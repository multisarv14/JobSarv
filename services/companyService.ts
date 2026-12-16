import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

export type CompanyStatus = 'pending' | 'approved' | 'rejected';

export interface CompanyProfile {
    id: string;
    name: string;
    website: string;
    location: string;
    industry: string;
    size: string;
    about: string;
    status: CompanyStatus;
}

const toCompany = (id: string, data: Record<string, unknown>): CompanyProfile => ({
    id,
    name: String(data.name || ''),
    website: String(data.website || ''),
    location: String(data.location || ''),
    industry: String(data.industry || ''),
    size: String(data.size || ''),
    about: String(data.about || ''),
    status: (['approved', 'rejected'].includes(String(data.status)) ? data.status : 'pending') as CompanyStatus,
});

export const getCompanyProfile = async (employerId: string) => {
    const snapshot = await getDoc(doc(db, 'companies', employerId));
    return snapshot.exists() ? toCompany(snapshot.id, snapshot.data()) : null;
};

export type CompanyFields = Omit<CompanyProfile, 'id' | 'status'>;

// First save creates a pending profile; later saves keep the admin's decision.
export const saveCompanyProfile = async (employerId: string, fields: CompanyFields, exists: boolean) => {
    const ref = doc(db, 'companies', employerId);
    if (exists) return updateDoc(ref, { ...fields, updatedAt: serverTimestamp() });
    return setDoc(ref, { ...fields, employerId, status: 'pending', createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
};

export const getAllCompanies = async (): Promise<CompanyProfile[]> => {
    const snapshot = await getDocs(collection(db, 'companies'));
    return snapshot.docs.map(item => toCompany(item.id, item.data()));
};

export const setCompanyStatus = (companyId: string, status: CompanyStatus) =>
    updateDoc(doc(db, 'companies', companyId), { status, updatedAt: serverTimestamp() });
