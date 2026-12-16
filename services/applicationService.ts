import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
    type DocumentData,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, storage } from './firebase';
import { AppNotification, ApplicationStatus, Job, JobApplication } from '../types';

export const APPLICATION_STATUSES: ApplicationStatus[] = ['New', 'Shortlisted', 'Rejected', 'Hired'];
export const MAX_RESUME_BYTES = 5 * 1024 * 1024;

const applicationsCollection = collection(db, 'applications');
const notificationsCollection = collection(db, 'notifications');

const millis = (value: unknown): number =>
    value && typeof (value as { toMillis?: unknown }).toMillis === 'function'
        ? (value as { toMillis: () => number }).toMillis()
        : Date.now();

const toApplication = (id: string, data: DocumentData): JobApplication => ({
    id,
    jobDocId: String(data.jobDocId || ''),
    jobTitle: String(data.jobTitle || ''),
    company: String(data.company || ''),
    employerId: String(data.employerId || ''),
    seekerId: String(data.seekerId || ''),
    candidateName: String(data.candidateName || ''),
    candidateEmail: String(data.candidateEmail || ''),
    candidatePhone: String(data.candidatePhone || ''),
    coverNote: String(data.coverNote || ''),
    resumeUrl: String(data.resumeUrl || ''),
    resumeName: String(data.resumeName || ''),
    status: APPLICATION_STATUSES.includes(data.status) ? data.status : 'New',
    appliedAt: millis(data.appliedAt),
});

const notify = async (toUserId: string, message: string, applicationId: string) => {
    const fromUserId = auth.currentUser?.uid;
    if (!fromUserId) return;
    try {
        await addDoc(notificationsCollection, {
            toUserId,
            fromUserId,
            message,
            applicationId,
            read: false,
            createdAt: serverTimestamp(),
        });
    } catch (error) {
        // A failed notification must never undo a successful apply / status change.
        console.error('Failed to create notification', error);
    }
};

export const applicationIdFor = (jobDocId: string, seekerId: string) => `${jobDocId}_${seekerId}`;

export const hasApplied = async (job: Job, seekerId: string): Promise<boolean> => {
    if (!job.docId) return false;
    const snapshot = await getDoc(doc(db, 'applications', applicationIdFor(job.docId, seekerId)));
    return snapshot.exists();
};

export interface ApplyInput {
    job: Job;
    fullName: string;
    email: string;
    phone: string;
    coverNote: string;
    resumeFile?: File | null;
}

export const applyToJob = async ({ job, fullName, email, phone, coverNote, resumeFile }: ApplyInput) => {
    const seekerId = auth.currentUser?.uid;
    if (!seekerId) throw new Error('Please log in to apply.');
    if (!job.docId || !job.employerId) throw new Error('This is a sample listing and cannot take applications.');

    const id = applicationIdFor(job.docId, seekerId);
    if (await hasApplied(job, seekerId)) {
        throw new Error('You have already applied for this job.');
    }

    let resumeUrl = '';
    let resumeName = '';
    if (resumeFile) {
        if (resumeFile.size > MAX_RESUME_BYTES) throw new Error('Resume must be 5 MB or smaller.');
        const safeName = resumeFile.name.replace(/[^\w.-]+/g, '_');
        const fileRef = ref(storage, `resumes/${seekerId}/${job.docId}/${safeName}`);
        await uploadBytes(fileRef, resumeFile, { contentType: resumeFile.type });
        resumeUrl = await getDownloadURL(fileRef);
        resumeName = resumeFile.name;
    }

    // Deterministic id + rules that only allow create = no duplicate applications.
    await setDoc(doc(db, 'applications', id), {
        jobDocId: job.docId,
        jobTitle: job.title,
        company: job.company,
        employerId: job.employerId,
        seekerId,
        candidateName: fullName.trim(),
        candidateEmail: email.trim(),
        candidatePhone: phone.trim(),
        coverNote: coverNote.trim(),
        resumeUrl,
        resumeName,
        status: 'New',
        appliedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });

    await notify(job.employerId, `${fullName.trim() || 'A candidate'} applied for ${job.title}.`, id);
    return id;
};

export const getMyApplications = async (seekerId: string): Promise<JobApplication[]> => {
    const snapshot = await getDocs(query(applicationsCollection, where('seekerId', '==', seekerId)));
    return snapshot.docs.map(d => toApplication(d.id, d.data())).sort((a, b) => b.appliedAt - a.appliedAt);
};

export const getEmployerApplications = async (employerId: string): Promise<JobApplication[]> => {
    const snapshot = await getDocs(query(applicationsCollection, where('employerId', '==', employerId)));
    return snapshot.docs.map(d => toApplication(d.id, d.data())).sort((a, b) => b.appliedAt - a.appliedAt);
};

export const updateApplicationStatus = async (application: JobApplication, status: ApplicationStatus) => {
    await updateDoc(doc(db, 'applications', application.id), { status, updatedAt: serverTimestamp() });
    await notify(
        application.seekerId,
        `Your application for ${application.jobTitle} at ${application.company} is now ${status}.`,
        application.id,
    );
};

export const getMyNotifications = async (userId: string): Promise<AppNotification[]> => {
    const snapshot = await getDocs(query(notificationsCollection, where('toUserId', '==', userId)));
    return snapshot.docs
        .map(d => {
            const data = d.data();
            return {
                id: d.id,
                toUserId: String(data.toUserId || ''),
                fromUserId: String(data.fromUserId || ''),
                message: String(data.message || ''),
                applicationId: String(data.applicationId || ''),
                read: data.read === true,
                createdAt: millis(data.createdAt),
            };
        })
        .sort((a, b) => b.createdAt - a.createdAt);
};

export const markNotificationRead = (id: string) => updateDoc(doc(db, 'notifications', id), { read: true });
