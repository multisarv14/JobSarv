import React, { useEffect, useState } from 'react';
import { AdminUser, deleteAdminJob, getAdminJobs, getAdminUsers, setJobStatus, updateUserRole, updateUserStatus } from '../services/adminService';
import { CompanyProfile, CompanyStatus, getAllCompanies, setCompanyStatus } from '../services/companyService';
import { Job, JobStatus, User } from '../types';

type Tab = 'jobs' | 'companies' | 'users' | 'reports';
type Role = 'seeker' | 'employer' | 'admin';

const STATUS_STYLE: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    closed: 'bg-slate-200 text-slate-700',
};

const Badge: React.FC<{ status: string }> = ({ status }) => (
    <span className={`rounded-full px-2 py-0.5 text-xs font-bold capitalize ${STATUS_STYLE[status] || STATUS_STYLE.closed}`}>{status}</span>
);

const btn = 'shrink-0 rounded-md border px-3 py-1.5 text-xs font-bold';

const AdminDashboardPage: React.FC<{ user: User }> = ({ user }) => {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [companies, setCompanies] = useState<CompanyProfile[]>([]);
    const [tab, setTab] = useState<Tab>('jobs');
    const [jobFilter, setJobFilter] = useState<JobStatus | 'all'>('pending');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([getAdminUsers(), getAdminJobs(), getAllCompanies()])
            .then(([loadedUsers, loadedJobs, loadedCompanies]) => {
                setUsers(loadedUsers);
                setJobs(loadedJobs);
                setCompanies(loadedCompanies);
            })
            .catch(loadError => {
                console.error('Failed to load admin data:', loadError);
                setError('Management data could not be loaded. Check your admin permissions.');
            })
            .finally(() => setLoading(false));
    }, []);

    // Runs a write, reports failures instead of silently changing the UI.
    const run = async (action: () => Promise<unknown>, apply: () => void) => {
        setError('');
        try {
            await action();
            apply();
        } catch (actionError) {
            console.error('Admin action failed:', actionError);
            setError('That action failed. Please try again.');
        }
    };

    const changeJob = (job: Job, status: JobStatus) =>
        run(() => setJobStatus(job.docId!, status), () => setJobs(current => current.map(item => item.docId === job.docId ? { ...item, status } : item)));

    const removeJob = (job: Job) => {
        if (!window.confirm(`Delete ${job.title} at ${job.company}?`)) return;
        run(() => deleteAdminJob(job.docId!), () => setJobs(current => current.filter(item => item.docId !== job.docId)));
    };

    const changeCompany = (company: CompanyProfile, status: CompanyStatus) =>
        run(() => setCompanyStatus(company.id, status), () => setCompanies(current => current.map(item => item.id === company.id ? { ...item, status } : item)));

    const toggleUser = (target: AdminUser) => {
        const status = target.status === 'suspended' ? 'active' : 'suspended';
        run(() => updateUserStatus(target.id, status), () => setUsers(current => current.map(item => item.id === target.id ? { ...item, status } : item)));
    };

    const changeRole = (target: AdminUser, role: Role) => {
        if (!window.confirm(`Change ${target.email} to ${role}?`)) return;
        run(() => updateUserRole(target.id, role), () => setUsers(current => current.map(item => item.id === target.id ? { ...item, role } : item)));
    };

    const countJobs = (status: JobStatus) => jobs.filter(item => item.status === status).length;
    const visibleJobs = jobFilter === 'all' ? jobs : jobs.filter(item => item.status === jobFilter);
    const tabs: { id: Tab; label: string }[] = [
        { id: 'jobs', label: `Jobs (${countJobs('pending')} pending)` },
        { id: 'companies', label: `Companies (${companies.filter(item => item.status === 'pending').length} pending)` },
        { id: 'users', label: `Users (${users.length})` },
        { id: 'reports', label: 'Reports' },
    ];

    const row = 'flex items-center justify-between gap-3 border-b border-slate-100 pb-3';

    return (
        <div className="min-h-[calc(100vh-72px)] bg-slate-100 p-4 sm:p-6 lg:p-10">
            <div className="mx-auto max-w-7xl">
                <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700">Jobsarv operations</p>
                        <h1 className="mt-2 text-3xl font-bold text-slate-900">Admin control center</h1>
                        <p className="mt-2 text-slate-500">Approve jobs and companies, manage users and roles.</p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-2 text-sm font-semibold text-slate-600 shadow-sm">Signed in as {user.email}</span>
                </div>
                {error && <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>}
                <div className="mb-6 flex flex-wrap gap-2">
                    {tabs.map(item => (
                        <button key={item.id} onClick={() => setTab(item.id)} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === item.id ? 'bg-orange-600 text-white' : 'bg-white text-slate-600 hover:text-orange-700'}`}>{item.label}</button>
                    ))}
                </div>
                {loading && <p className="text-slate-500">Loading...</p>}

                {!loading && tab === 'jobs' && (
                    <section className="rounded-xl bg-white p-5 shadow-sm">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-xl font-bold text-slate-900">Job moderation</h2>
                            <select value={jobFilter} onChange={event => setJobFilter(event.target.value as JobStatus | 'all')} className="rounded-md border-slate-300 text-sm">
                                <option value="pending">Pending ({countJobs('pending')})</option>
                                <option value="approved">Approved ({countJobs('approved')})</option>
                                <option value="rejected">Rejected ({countJobs('rejected')})</option>
                                <option value="closed">Closed ({countJobs('closed')})</option>
                                <option value="all">All ({jobs.length})</option>
                            </select>
                        </div>
                        <div className="space-y-3">
                            {visibleJobs.length === 0 && <p className="text-sm text-slate-500">No jobs in this view.</p>}
                            {visibleJobs.map(item => (
                                <div key={item.docId} className={row}>
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-slate-800">{item.title} <Badge status={item.status || 'pending'} /></p>
                                        <p className="truncate text-sm text-slate-500">{item.company} · {item.location}</p>
                                    </div>
                                    <div className="flex flex-wrap justify-end gap-2">
                                        {item.status !== 'approved' && item.status !== 'closed' && <button onClick={() => changeJob(item, 'approved')} className={`${btn} border-green-200 text-green-700 hover:bg-green-50`}>Approve</button>}
                                        {item.status !== 'rejected' && item.status !== 'closed' && <button onClick={() => changeJob(item, 'rejected')} className={`${btn} border-red-100 text-red-600 hover:bg-red-50`}>Reject</button>}
                                        <button onClick={() => removeJob(item)} className={`${btn} border-slate-200 text-slate-600 hover:bg-slate-50`}>Delete</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {!loading && tab === 'companies' && (
                    <section className="rounded-xl bg-white p-5 shadow-sm">
                        <h2 className="mb-4 text-xl font-bold text-slate-900">Company profiles</h2>
                        <div className="space-y-3">
                            {companies.length === 0 && <p className="text-sm text-slate-500">No company profiles yet.</p>}
                            {companies.map(item => (
                                <div key={item.id} className={row}>
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-slate-800">{item.name} <Badge status={item.status} /></p>
                                        <p className="truncate text-sm text-slate-500">{[item.industry, item.location, item.website].filter(Boolean).join(' · ')}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {item.status !== 'approved' && <button onClick={() => changeCompany(item, 'approved')} className={`${btn} border-green-200 text-green-700 hover:bg-green-50`}>Approve</button>}
                                        {item.status !== 'rejected' && <button onClick={() => changeCompany(item, 'rejected')} className={`${btn} border-red-100 text-red-600 hover:bg-red-50`}>Reject</button>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {!loading && tab === 'users' && (
                    <section className="rounded-xl bg-white p-5 shadow-sm">
                        <h2 className="mb-4 text-xl font-bold text-slate-900">Users and roles</h2>
                        <div className="space-y-3">
                            {users.map(item => (
                                <div key={item.id} className={row}>
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-slate-800">{item.fullName || item.email}</p>
                                        <p className="truncate text-sm text-slate-500">{item.email} · {item.status}</p>
                                    </div>
                                    {item.email !== user.email && (
                                        <div className="flex items-center gap-2">
                                            <select value={item.role} onChange={event => changeRole(item, event.target.value as Role)} className="rounded-md border-slate-300 text-xs">
                                                <option value="seeker">seeker</option>
                                                <option value="employer">employer</option>
                                                <option value="admin">admin</option>
                                            </select>
                                            <button onClick={() => toggleUser(item)} className={`${btn} border-slate-200 text-slate-600 hover:border-orange-300 hover:text-orange-700`}>{item.status === 'suspended' ? 'Activate' : 'Suspend'}</button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {!loading && tab === 'reports' && (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            ['Total users', users.length],
                            ['Employers', users.filter(item => item.role === 'employer').length],
                            ['Job seekers', users.filter(item => item.role === 'seeker').length],
                            ['Suspended users', users.filter(item => item.status === 'suspended').length],
                            ['Live jobs', countJobs('approved')],
                            ['Jobs awaiting approval', countJobs('pending')],
                            ['Rejected / closed jobs', countJobs('rejected') + countJobs('closed')],
                            ['Companies awaiting approval', companies.filter(item => item.status === 'pending').length],
                        ].map(([label, value]) => (
                            <div key={label} className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-3xl font-bold text-slate-900">{value}</p></div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboardPage;
