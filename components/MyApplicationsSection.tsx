import React, { useEffect, useState } from 'react';
import { ApplicationStatus, JobApplication } from '../types';
import { getMyApplications } from '../services/applicationService';
import { auth } from '../services/firebase';
import NotificationsPanel from './NotificationsPanel';

export const STATUS_BADGE: Record<ApplicationStatus, string> = {
    New: 'bg-blue-100 text-blue-800',
    Shortlisted: 'bg-purple-100 text-purple-800',
    Rejected: 'bg-red-100 text-red-800',
    Hired: 'bg-green-100 text-green-800',
};

// Job seeker: real applied-jobs list with the employer-set status.
const MyApplicationsSection: React.FC = () => {
    const [applications, setApplications] = useState<JobApplication[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const uid = auth.currentUser?.uid;
        if (!uid) {
            setLoading(false);
            return;
        }
        getMyApplications(uid)
            .then(setApplications)
            .catch(err => {
                console.error('Failed to load applications', err);
                setError('Could not load your applications. Please try again.');
            })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="bg-white p-8 rounded-lg shadow-sm">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-4">My Applications</h2>
            <NotificationsPanel />
            {error && <p className="text-sm text-red-600">{error}</p>}
            {loading ? (
                <p className="text-gray-500">Loading...</p>
            ) : applications.length === 0 ? (
                <p className="text-gray-500">You have not applied to any jobs yet.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[600px]">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="p-3 text-sm font-semibold text-gray-600">Job Title</th>
                                <th className="p-3 text-sm font-semibold text-gray-600">Company</th>
                                <th className="p-3 text-sm font-semibold text-gray-600">Applied</th>
                                <th className="p-3 text-sm font-semibold text-gray-600">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {applications.map(app => (
                                <tr key={app.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3 text-gray-800 font-medium">{app.jobTitle}</td>
                                    <td className="p-3 text-gray-700">{app.company}</td>
                                    <td className="p-3 text-gray-500">{new Date(app.appliedAt).toLocaleDateString()}</td>
                                    <td className="p-3">
                                        <span className={`px-2 py-1 text-xs font-bold rounded-full ${STATUS_BADGE[app.status]}`}>{app.status}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default MyApplicationsSection;
