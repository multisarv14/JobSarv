import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { deleteObject, getBytes, ref, uploadBytes } from 'firebase/storage';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let env: RulesTestEnvironment;
const pdf = { contentType: 'application/pdf' };
const bytes = (n: number) => new Uint8Array(n);

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-jobsarv',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
    storage: { rules: readFileSync('storage.rules', 'utf8'), host: '127.0.0.1', port: 9199 },
  });
});
afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.clearStorage();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const fs = ctx.firestore();
    await setDoc(doc(fs, 'users/admin1'), { uid: 'admin1', role: 'admin' });
    await setDoc(doc(fs, 'companies/c1'), { ownerId: 'emp1', name: 'Acme' });
    await setDoc(doc(fs, 'applications/a1'), { seekerId: 'seek1', employerId: 'emp1', jobId: 'j1', status: 'New' });
    await uploadBytes(ref(ctx.storage(), 'resumes/seek1/cv.pdf'), bytes(10), pdf);
  });
});

const db = (uid?: string) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();
const st = (uid?: string) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).storage();

describe('companies', () => {
  it('is publicly readable', () => assertSucceeds(getDoc(doc(db(), 'companies/c1'))));
  it('owner can update', () => assertSucceeds(updateDoc(doc(db('emp1'), 'companies/c1'), { name: 'New' })));
  it('other user cannot update', () => assertFails(updateDoc(doc(db('seek1'), 'companies/c1'), { name: 'X' })));
  it('cannot create for someone else', () => assertFails(setDoc(doc(db('seek1'), 'companies/c2'), { ownerId: 'emp1' })));
  it('anonymous cannot create', () => assertFails(setDoc(doc(db(), 'companies/c2'), { ownerId: 'x' })));
});

describe('applications', () => {
  const app = { seekerId: 'seek1', employerId: 'emp1', jobId: 'j2', status: 'New' };
  it('seeker can apply as themselves', () => assertSucceeds(setDoc(doc(db('seek1'), 'applications/a2'), app)));
  it('seeker cannot apply as another user', () => assertFails(setDoc(doc(db('seek2'), 'applications/a2'), app)));
  it('cannot create with non-New status', () => assertFails(setDoc(doc(db('seek1'), 'applications/a2'), { ...app, status: 'Shortlisted' })));
  it('anonymous cannot apply', () => assertFails(setDoc(doc(db(), 'applications/a2'), app)));
  it('seeker, employer, admin can read', async () => {
    await assertSucceeds(getDoc(doc(db('seek1'), 'applications/a1')));
    await assertSucceeds(getDoc(doc(db('emp1'), 'applications/a1')));
    await assertSucceeds(getDoc(doc(db('admin1'), 'applications/a1')));
  });
  it('strangers and anonymous cannot read', async () => {
    await assertFails(getDoc(doc(db('seek2'), 'applications/a1')));
    await assertFails(getDoc(doc(db(), 'applications/a1')));
  });
  it('employer can change status only', async () => {
    await assertSucceeds(updateDoc(doc(db('emp1'), 'applications/a1'), { status: 'Reviewed' }));
    await assertFails(updateDoc(doc(db('emp1'), 'applications/a1'), { seekerId: 'seek2' }));
  });
  it('seeker cannot change status', () => assertFails(updateDoc(doc(db('seek1'), 'applications/a1'), { status: 'Shortlisted' })));
  it('seeker can withdraw, stranger cannot', async () => {
    await assertFails(deleteDoc(doc(db('seek2'), 'applications/a1')));
    await assertSucceeds(deleteDoc(doc(db('seek1'), 'applications/a1')));
  });
});

describe('storage resumes', () => {
  it('owner can upload a PDF', () => assertSucceeds(uploadBytes(ref(st('seek1'), 'resumes/seek1/new.pdf'), bytes(100), pdf)));
  it('other user cannot upload to it', () => assertFails(uploadBytes(ref(st('seek2'), 'resumes/seek1/new.pdf'), bytes(100), pdf)));
  it('rejects wrong type', () => assertFails(uploadBytes(ref(st('seek1'), 'resumes/seek1/a.exe'), bytes(100), { contentType: 'application/x-msdownload' })));
  it('rejects files over 5 MB', () => assertFails(uploadBytes(ref(st('seek1'), 'resumes/seek1/big.pdf'), bytes(5 * 1024 * 1024 + 1), pdf)));
  it('owner and admin can read', async () => {
    await assertSucceeds(getBytes(ref(st('seek1'), 'resumes/seek1/cv.pdf')));
    await assertSucceeds(getBytes(ref(st('admin1'), 'resumes/seek1/cv.pdf')));
  });
  it('others and anonymous cannot read', async () => {
    await assertFails(getBytes(ref(st('seek2'), 'resumes/seek1/cv.pdf')));
    await assertFails(getBytes(ref(st(), 'resumes/seek1/cv.pdf')));
  });
  it('stranger cannot delete', () => assertFails(deleteObject(ref(st('seek2'), 'resumes/seek1/cv.pdf'))));
});

describe('storage logos', () => {
  const png = { contentType: 'image/png' };
  it('owner can upload image', () => assertSucceeds(uploadBytes(ref(st('emp1'), 'logos/emp1/l.png'), bytes(100), png)));
  it('rejects non-image', () => assertFails(uploadBytes(ref(st('emp1'), 'logos/emp1/l.pdf'), bytes(100), pdf)));
  it('rejects over 2 MB', () => assertFails(uploadBytes(ref(st('emp1'), 'logos/emp1/l.png'), bytes(2 * 1024 * 1024 + 1), png)));
  it('other user cannot write', () => assertFails(uploadBytes(ref(st('seek1'), 'logos/emp1/l.png'), bytes(10), png)));
  it('is publicly readable', async () => {
    await uploadBytes(ref(st('emp1'), 'logos/emp1/l.png'), bytes(10), png);
    await assertSucceeds(getBytes(ref(st(), 'logos/emp1/l.png')));
  });
});
