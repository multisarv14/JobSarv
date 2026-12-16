import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    query,
    serverTimestamp,
    updateDoc,
    where,
} from 'firebase/firestore';
import { db } from './firebase';
import { Job, JobStatus } from '../types';

const jobsCollection = collection(db, 'jobs');

export type JobInput = Omit<Job, 'id' | 'status' | 'docId' | 'employerId'>;

export const toJob = (docId: string, data: Record<string, unknown>): Job => ({
    id: typeof data.id === 'number' ? data.id : Number(docId) || 0,
    docId,
    status: (['pending', 'approved', 'rejected', 'closed'].includes(String(data.status)) ? data.status : 'pending') as JobStatus,
    employerId: String(data.employerId || ''),
    title: String(data.title || ''),
    company: String(data.company || ''),
    logo: String(data.logo || `https://picsum.photos/seed/${docId}/100`),
    location: String(data.location || ''),
    type: data.type as Job['type'],
    workModel: data.workModel as Job['workModel'],
    salary: String(data.salary || ''),
    minSalary: Number(data.minSalary || 0),
    maxSalary: Number(data.maxSalary || 0),
    experienceLevel: data.experienceLevel as Job['experienceLevel'],
    description: String(data.description || ''),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    recommended: data.recommended === true,
    region: data.region as Job['region'],
});

const byNewest = (first: Job, second: Job) => second.id - first.id;

// Public listing: only admin-approved jobs.
export const getJobs = async (): Promise<Job[]> => {
    const snapshot = await getDocs(query(jobsCollection, where('status', '==', 'approved')));
    return snapshot.docs.map(item => toJob(item.id, item.data())).sort(byNewest);
};

// Employer's own jobs in every status.
export const getEmployerJobs = async (employerId: string): Promise<Job[]> => {
    const snapshot = await getDocs(query(jobsCollection, where('employerId', '==', employerId)));
    return snapshot.docs.map(item => toJob(item.id, item.data())).sort(byNewest);
};

// New jobs always start as pending; an admin must approve them.
export const createJob = async (job: JobInput, employerId: string) => {
    const id = Date.now();
    await addDoc(jobsCollection, {
        ...job,
        id,
        employerId,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
    return id;
};

export const deleteEmployerJob = (docId: string) => deleteDoc(doc(db, 'jobs', docId));

// Editing sends the job back to moderation.
export const updateJob = (docId: string, job: JobInput) =>
    updateDoc(doc(db, 'jobs', docId), { ...job, status: 'pending', updatedAt: serverTimestamp() });

export const closeJob = (docId: string) => updateDoc(doc(db, 'jobs', docId), { status: 'closed', updatedAt: serverTimestamp() });
// Reopening needs moderation again.
export const reopenJob = (docId: string) => updateDoc(doc(db, 'jobs', docId), { status: 'pending', updatedAt: serverTimestamp() });
