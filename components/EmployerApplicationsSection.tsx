import React, { useEffect, useMemo, useState } from 'react';
import { ApplicationStatus, JobApplication } from '../types';
import { APPLICATION_STATUSES, getEmployerApplications, updateApplicationStatus } from '../services/applicationService';
import { auth } from '../services/firebase';
import NotificationsPanel from './NotificationsPanel';
import { STATUS_BADGE } from './MyApplicationsSection';

// Employer: applicants per own job, status change, contact candidate.
const EmployerApplicationsSection: React.FC = () => {
    const [applications, setApplications] = useState<JobApplication[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [jobFilter, setJobFilter] = useState('all');
    const [savingId, setSavingId] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        const uid = auth.currentUser?.uid;
        if (!uid) {
            setLoading(false);
            return;
        }
        getEmployerApplications(uid)
            .then(setApplications)
            .catch(err => {
                console.error('Failed to load applications', err);
                setError('Could not load applications. Please try again.');
            })
            .finally(() => setLoading(false));
    }, []);

    const jobs = useMemo(() => {
        const map = new Map<string, string>();
        applications.forEach(a => map.set(a.jobDocId, a.jobTitle));
        return Array.from(map.entries());
    }, [applications]);

    const visible = jobFilter === 'all' ? applications : applications.filter(a => a.jobDocId === jobFilter);

    const changeStatus = async (app: JobApplication, status: ApplicationStatus) => {
        if (status === app.status) return;
        setSavingId(app.id);
        setError('');
        try {
            await updateApplicationStatus(app, status);
            setApplications(prev => prev.map(a => (a.id === app.id ? { ...a, status } : a)));
            setRefreshKey(k => k + 1);
        } catch (err) {
            console.error('Failed to update status', err);
            setError('Could not update the status. Please try again.');
        } finally {
            setSavingId('');
        }
    };

    return (
        <div className="bg-white p-8 rounded-lg shadow-sm">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-4">Manage Applications</h2>
            <NotificationsPanel refreshKey={refreshKey} />
            {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
            {loading ? (
                <p className="text-gray-500">Loading...</p>
            ) : applications.length === 0 ? (
                <p className="text-gray-500">No applications yet. They will appear here when candidates apply to your jobs.</p>
            ) : (
                <>
                    <label className="mb-4 block text-sm font-medium text-gray-700">
                        Job{' '}
                        <select value={jobFilter} onChange={e => setJobFilter(e.target.value)} className="ml-2 rounded-md border border-gray-300 p-1.5">
                            <option value="all">All jobs ({applications.length})</option>
                            {jobs.map(([id, title]) => (
                                <option key={id} value={id}>{title} ({applications.filter(a => a.jobDocId === id).length})</option>
                            ))}
                        </select>
                    </label>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[760px]">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="p-3 text-sm font-semibold text-gray-600">Candidate</th>
                                    <th className="p-3 text-sm font-semibold text-gray-600">Applied For</th>
                                    <th className="p-3 text-sm font-semibold text-gray-600">Date Applied</th>
                                    <th className="p-3 text-sm font-semibold text-gray-600">Status</th>
                                    <th className="p-3 text-sm font-semibold text-gray-600">Contact</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visible.map(app => (
                                    <tr key={app.id} className="border-b align-top hover:bg-gray-50">
                                        <td className="p-3">
                                            <p className="font-medium text-gray-800">{app.candidateName || 'Candidate'}</p>
                                            <p className="text-sm text-gray-500">{app.candidateEmail}</p>
                                            {app.candidatePhone && <p className="text-sm text-gray-500">{app.candidatePhone}</p>}
                                            {app.coverNote && <p className="mt-1 max-w-xs text-sm italic text-gray-600">&ldquo;{app.coverNote}&rdquo;</p>}
                                        </td>
                                        <td className="p-3 text-gray-700">{app.jobTitle}</td>
                                        <td className="p-3 text-gray-500">{new Date(app.appliedAt).toLocaleDateString()}</td>
                                        <td className="p-3">
                                            <span className={`mb-1 inline-block px-2 py-1 text-xs font-bold rounded-full ${STATUS_BADGE[app.status]}`}>{app.status}</span>
                                            <select
                                                aria-label={`Change status for ${app.candidateName}`}
                                                value={app.status}
                                                disabled={savingId === app.id}
                                                onChange={e => changeStatus(app, e.target.value as ApplicationStatus)}
                                                className="block rounded-md border border-gray-300 p-1 text-sm"
                                            >
                                                {APPLICATION_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </td>
                                        <td className="p-3 space-y-1 text-sm">
                                            {app.candidateEmail && (
                                                <a href={`mailto:${app.candidateEmail}?subject=${encodeURIComponent(`Your application for ${app.jobTitle}`)}`} className="block font-medium text-indigo-600 hover:text-indigo-900">Email</a>
                                            )}
                                            {app.candidatePhone && <a href={`tel:${app.candidatePhone}`} className="block font-medium text-indigo-600 hover:text-indigo-900">Call</a>}
                                            {app.resumeUrl && <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer" className="block font-medium text-indigo-600 hover:text-indigo-900">Resume</a>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
};

export default EmployerApplicationsSection;
