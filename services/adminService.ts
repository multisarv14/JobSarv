import {
    collection,
    deleteDoc,
    doc,
    getDocs,
    serverTimestamp,
    updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { Job, JobStatus } from '../types';
import { toJob } from './jobService';

export interface AdminUser {
    id: string;
    fullName: string;
    email: string;
    role: string;
    status: string;
}

export const getAdminUsers = async (): Promise<AdminUser[]> => {
    const snapshot = await getDocs(collection(db, 'users'));
    return snapshot.docs.map(item => ({ id: item.id, ...(item.data() as Omit<AdminUser, 'id'>) }));
};

export const getAdminJobs = async (): Promise<Job[]> => {
    const snapshot = await getDocs(collection(db, 'jobs'));
    return snapshot.docs.map(item => toJob(item.id, item.data())).sort((a, b) => b.id - a.id);
};

export const updateUserStatus = (userId: string, status: string) => updateDoc(doc(db, 'users', userId), { status, updatedAt: serverTimestamp() });
export const updateUserRole = (userId: string, role: 'seeker' | 'employer' | 'admin') => updateDoc(doc(db, 'users', userId), { role, updatedAt: serverTimestamp() });
export const setJobStatus = (jobId: string, status: JobStatus) => updateDoc(doc(db, 'jobs', jobId), { status, updatedAt: serverTimestamp() });
export const deleteAdminJob = (jobId: string) => deleteDoc(doc(db, 'jobs', jobId));
