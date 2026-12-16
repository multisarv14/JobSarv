import { where } from 'firebase/firestore';
import { fetchCollection } from './dataService';
import { Application, AppliedJob } from '../types';

type RawDoc = { id: string } & Record<string, unknown>;

const formatDate = (value: unknown): string => {
    const date = typeof (value as { toDate?: unknown })?.toDate === 'function'
        ? (value as { toDate: () => Date }).toDate()
        : typeof value === 'string' || typeof value === 'number' ? new Date(value) : null;
    return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString() : '';
};

const APPLIED_STATUSES: AppliedJob['status'][] = ['Applied', 'Under Review', 'Interview', 'Not Selected'];
const EMPLOYER_STATUSES: Application['status'][] = ['New', 'Reviewed', 'Shortlisted', 'Interview', 'Rejected'];

/** Applications submitted by the signed-in job seeker. */
export const getSeekerApplications = async (candidateId: string): Promise<AppliedJob[]> => {
    const docs = await fetchCollection<RawDoc>('applications', where('candidateId', '==', candidateId));
    return docs.map(doc => ({
        id: doc.id,
        title: String(doc.jobTitle || ''),
        company: String(doc.company || ''),
        applied: formatDate(doc.createdAt),
        status: APPLIED_STATUSES.includes(doc.status as AppliedJob['status']) ? doc.status as AppliedJob['status'] : 'Applied',
    }));
};

/** Applications received for the signed-in employer's jobs. */
export const getEmployerApplications = async (employerId: string): Promise<Application[]> => {
    const docs = await fetchCollection<RawDoc>('applications', where('employerId', '==', employerId));
    return docs.map(doc => ({
        id: doc.id,
        candidateName: String(doc.candidateName || 'Candidate'),
        candidatePhoto: String(doc.candidatePhoto || ''),
        jobTitle: String(doc.jobTitle || ''),
        experience: String(doc.experience || ''),
        appliedDate: formatDate(doc.createdAt),
        status: EMPLOYER_STATUSES.includes(doc.status as Application['status']) ? doc.status as Application['status'] : 'New',
    }));
};
