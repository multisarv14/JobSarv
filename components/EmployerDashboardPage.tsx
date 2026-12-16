import React, { useState, useEffect } from 'react';
import { User, Application, EmployerJob, Plan, Candidate, MessageThread, ChatMessage, Job } from '../types';
import { MOCK_APPLICATIONS, EMPLOYER_PLANS, MOCK_CANDIDATES, MOCK_MESSAGE_THREADS, MOCK_CHAT_HISTORY } from '../constants';
import { auth } from '../services/firebase';
import { closeJob, createJob, deleteEmployerJob, getEmployerJobs, JobInput, reopenJob, updateJob } from '../services/jobService';
import { CompanyFields, getCompanyProfile, saveCompanyProfile } from '../services/companyService';

interface EmployerDashboardPageProps {
    user: User;
    initialSection?: string;
    setInitialSection: (section?: string) => void;
}

const ICONS: { [key: string]: React.ReactElement } = {
    dashboard: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
    post: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    jobs: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
    applications: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
    resumes: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" /></svg>,
    messages: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>,
    profile: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
    reports: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
    subscriptions: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01M12 6v-1m0-1H9.5a2.5 2.5 0 00-2.5 2.5v1.5H15V6.5A2.5 2.5 0 0012.5 4H12z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18a6 6 0 100-12 6 6 0 000 12z" /></svg>,
};


const SidebarLink: React.FC<{
    icon: string;
    label: string;
    sectionId: string;
    activeSection: string;
    onClick: () => void;
}> = ({ icon, label, sectionId, activeSection, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
            activeSection === sectionId
                ? 'bg-indigo-100 text-indigo-700'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`}
    >
        <span className="mr-3">{ICONS[icon]}</span>
        <span>{label}</span>
    </button>
);


const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactElement; color: string; }> = ({ title, value, icon, color }) => (
     <div className={`p-5 rounded-lg shadow-sm bg-white border-l-4 ${color}`}>
        <div className="flex justify-between items-center">
            <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</p>
                <p className="text-3xl font-bold text-gray-800">{value}</p>
            </div>
            <div className="text-4xl text-gray-300">{icon}</div>
        </div>
    </div>
);

const STATUS_BADGE: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    closed: 'bg-gray-200 text-gray-700',
};
const STATUS_LABEL: Record<string, string> = { pending: 'Pending approval', approved: 'Live', rejected: 'Rejected', closed: 'Closed' };

const DashboardSection: React.FC<{ user: User }> = ({ user }) => {
    const [jobs, setJobs] = useState<Job[] | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const uid = auth.currentUser?.uid;
        if (!uid) return;
        getEmployerJobs(uid).then(setJobs).catch(loadError => {
            console.error('Failed to load jobs:', loadError);
            setError('Your job statistics could not be loaded.');
        });
    }, []);

    const count = (status: string) => (jobs || []).filter(job => job.status === status).length;

    return (
        <div className="space-y-8">
            <div className="bg-indigo-50 border-l-4 border-indigo-500 text-indigo-800 p-4 rounded-md shadow-sm">
                <h4 className="font-bold">Welcome back, {user.fullName}!</h4>
                <p>Here's a quick overview of your job postings.</p>
            </div>
            {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Live Jobs" value={jobs ? count('approved') : '-'} icon={ICONS.jobs} color="border-green-500" />
                <StatCard title="Pending Approval" value={jobs ? count('pending') : '-'} icon={ICONS.post} color="border-yellow-500" />
                <StatCard title="Rejected" value={jobs ? count('rejected') : '-'} icon={ICONS.reports} color="border-red-500" />
                <StatCard title="Closed" value={jobs ? count('closed') : '-'} icon={ICONS.subscriptions} color="border-gray-400" />
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Jobs</h3>
                {jobs && jobs.length === 0 && <p className="text-sm text-gray-500">You have not posted any jobs yet.</p>}
                <div className="divide-y">
                    {(jobs || []).slice(0, 5).map(job => (
                        <div key={job.docId} className="flex items-center justify-between gap-3 py-3">
                            <div className="min-w-0">
                                <p className="truncate font-medium text-gray-800">{job.title}</p>
                                <p className="truncate text-sm text-gray-500">{job.location}</p>
                            </div>
                            <span className={`px-2 py-1 text-xs font-bold rounded-full ${STATUS_BADGE[job.status || 'pending']}`}>{STATUS_LABEL[job.status || 'pending']}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const ApplicationsSection: React.FC = () => {
    const getStatusBadge = (status: Application['status']) => {
        switch (status) {
            case 'New': return 'bg-blue-100 text-blue-800';
            case 'Reviewed': return 'bg-yellow-100 text-yellow-800';
            case 'Shortlisted': return 'bg-purple-100 text-purple-800';
            case 'Interview': return 'bg-green-100 text-green-800';
            case 'Rejected': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    return (
        <div className="bg-white p-8 rounded-lg shadow-sm">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-4">Manage Applications</h2>
            <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[600px]">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 text-sm font-semibold text-gray-600">Candidate</th>
                            <th className="p-3 text-sm font-semibold text-gray-600">Applied For</th>
                            <th className="p-3 text-sm font-semibold text-gray-600">Date Applied</th>
                            <th className="p-3 text-sm font-semibold text-gray-600">Status</th>
                            <th className="p-3 text-sm font-semibold text-gray-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {MOCK_APPLICATIONS.map(app => (
                            <tr key={app.id} className="border-b hover:bg-gray-50">
                                <td className="p-3 flex items-center gap-3">
                                    <img src={app.candidatePhoto} alt={app.candidateName} className="w-10 h-10 rounded-full" />
                                    <div>
                                        <p className="font-medium text-gray-800">{app.candidateName}</p>
                                        <p className="text-sm text-gray-500">{app.experience} experience</p>
                                    </div>
                                </td>
                                <td className="p-3 text-gray-700">{app.jobTitle}</td>
                                <td className="p-3 text-gray-500">{app.appliedDate}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${getStatusBadge(app.status)}`}>
                                        {app.status}
                                    </span>
                                </td>
                                <td className="p-3 space-x-2">
                                    <button className="text-indigo-600 hover:text-indigo-900 text-sm font-medium">View</button>
                                    <button className="text-gray-500 hover:text-gray-800 text-sm font-medium">Message</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const BrowseResumesSection: React.FC = () => (
    <div className="bg-white p-8 rounded-lg shadow-sm">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-4">Browse Resumes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MOCK_CANDIDATES.map(candidate => (
                <div key={candidate.id} className="bg-gray-50 p-6 rounded-lg border hover:shadow-lg transition-shadow">
                    <div className="flex items-center gap-4 mb-4">
                        <img src={candidate.photo} alt={candidate.name} className="w-16 h-16 rounded-full" />
                        <div>
                            <h3 className="font-bold text-lg text-gray-800">{candidate.name}</h3>
                            <p className="text-sm text-gray-600">{candidate.title}</p>
                        </div>
                    </div>
                    <p className="text-sm text-gray-500"><span className="font-semibold">Experience:</span> {candidate.experience} years</p>
                    <p className="text-sm text-gray-500"><span className="font-semibold">Location:</span> {candidate.location}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {candidate.skills.slice(0, 3).map(skill => (
                            <span key={skill} className="bg-indigo-100 text-indigo-800 px-2 py-1 text-xs font-medium rounded-full">{skill}</span>
                        ))}
                    </div>
                    <button className="w-full mt-4 py-2 px-4 bg-indigo-600 text-white rounded-md font-semibold hover:bg-indigo-700">View Profile</button>
                </div>
            ))}
        </div>
    </div>
);

const MessagesSection: React.FC = () => {
    const [activeThread, setActiveThread] = useState<MessageThread>(MOCK_MESSAGE_THREADS[1]);
    const [messages, setMessages] = useState<ChatMessage[]>(MOCK_CHAT_HISTORY[activeThread.id]);
    const [newMessage, setNewMessage] = useState('');

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim() === '') return;
        const msg: ChatMessage = {
            id: `msg${Date.now()}`,
            sender: 'me',
            text: newMessage,
            timestamp: 'Just now'
        };
        setMessages([...messages, msg]);
        setNewMessage('');
    };

    return (
        <div className="flex h-[calc(100vh-12rem)] bg-white rounded-lg shadow-sm overflow-hidden">
            {/* Thread List */}
            <aside className="w-1/3 border-r">
                <div className="p-4 border-b">
                    <h2 className="text-xl font-bold text-gray-800">Messages</h2>
                </div>
                <div className="overflow-y-auto h-full">
                    {MOCK_MESSAGE_THREADS.map(thread => (
                        <button key={thread.id} onClick={() => { setActiveThread(thread); setMessages(MOCK_CHAT_HISTORY[thread.id]); }} className={`w-full text-left p-4 flex items-center gap-3 hover:bg-gray-50 ${activeThread.id === thread.id ? 'bg-indigo-50' : ''}`}>
                            <img src={thread.candidatePhoto} className="w-12 h-12 rounded-full" />
                            <div className="flex-1">
                                <div className="flex justify-between">
                                    <p className="font-semibold text-gray-800">{thread.candidateName}</p>
                                    {thread.unreadCount > 0 && <span className="text-xs bg-indigo-600 text-white font-bold px-2 py-1 rounded-full">{thread.unreadCount}</span>}
                                </div>
                                <p className="text-sm text-gray-600 truncate">{thread.lastMessage}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </aside>
            {/* Chat Window */}
            <main className="w-2/3 flex flex-col">
                <div className="p-4 border-b flex items-center gap-3">
                    <img src={activeThread.candidatePhoto} className="w-10 h-10 rounded-full" />
                    <div>
                        <p className="font-semibold text-gray-800">{activeThread.candidateName}</p>
                        <p className="text-sm text-gray-500">Regarding: {activeThread.jobTitle}</p>
                    </div>
                </div>
                <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-gray-50">
                    {messages.map(msg => (
                        <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xs lg:max-w-md p-3 rounded-lg ${msg.sender === 'me' ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-800'}`}>
                                <p>{msg.text}</p>
                                <p className={`text-xs mt-1 ${msg.sender === 'me' ? 'text-indigo-200' : 'text-gray-500'}`}>{msg.timestamp}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="p-4 border-t bg-white">
                    <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                        <input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} type="text" placeholder="Type a message..." className="w-full p-2 border rounded-md" />
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md font-semibold hover:bg-indigo-700">Send</button>
                    </form>
                </div>
            </main>
        </div>
    );
};

const PlaceholderSection: React.FC<{title: string}> = ({title}) => (
    <div className="bg-white p-8 rounded-lg shadow-sm text-center h-full flex flex-col justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
        <h2 className="text-3xl font-bold text-gray-800 mt-4">{title}</h2>
        <p className="mt-2 text-gray-500">This feature is under construction. Check back soon!</p>
    </div>
);

const toForm = (job?: Job | null) => ({
    title: job?.title || '', company: job?.company || '', location: job?.location || '',
    type: (job?.type || 'Full-time') as Job['type'],
    workModel: (job?.workModel || 'Hybrid') as Job['workModel'],
    experienceLevel: (job?.experienceLevel || 'Mid-level') as Job['experienceLevel'],
    salary: job?.salary || '', minSalary: job?.minSalary ? String(job.minSalary) : '', maxSalary: job?.maxSalary ? String(job.maxSalary) : '',
    description: job?.description || '', tags: job?.tags.join(', ') || '',
});

const PostJobSection: React.FC<{ editJob: Job | null; onDone: () => void }> = ({ editJob, onDone }) => {
    const [form, setForm] = useState(toForm(editJob));
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const updateField = (field: keyof typeof form, value: string) => {
        setForm(current => ({ ...current, [field]: value }));
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setMessage('');
        setError('');
        const employerId = auth.currentUser?.uid;
        if (!employerId) {
            setError('Your session has expired. Please sign in again.');
            return;
        }
        if (!form.title.trim() || !form.company.trim() || !form.location.trim() || !form.description.trim()) {
            setError('Please complete the required fields.');
            return;
        }

        const input: JobInput = {
            title: form.title.trim(), company: form.company.trim(), location: form.location.trim(),
            type: form.type, workModel: form.workModel, experienceLevel: form.experienceLevel,
            salary: form.salary.trim(), minSalary: Number(form.minSalary) || 0, maxSalary: Number(form.maxSalary) || 0,
            description: form.description.trim(), tags: form.tags.split(',').map(tag => tag.trim()).filter(Boolean),
            logo: editJob?.logo || `https://picsum.photos/seed/${form.company.trim()}/100`, recommended: editJob?.recommended || false,
        };

        setIsSaving(true);
        try {
            if (editJob?.docId) {
                await updateJob(editJob.docId, input);
                onDone();
                return;
            }
            await createJob(input, employerId);
            setForm(current => ({ ...current, title: '', location: '', salary: '', minSalary: '', maxSalary: '', description: '', tags: '' }));
            setMessage('Job submitted. It will appear in Find Jobs after an admin approves it.');
        } catch (submitError) {
            console.error('Failed to save job:', submitError);
            setError('The job could not be saved. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="bg-white p-8 rounded-lg shadow-sm max-w-4xl">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{editJob ? 'Edit Job' : 'Post a New Job'}</h2>
            <p className="text-gray-500 mb-6">{editJob ? 'Saving sends the job back for admin approval.' : 'New jobs go to Pending and become public once an admin approves them.'}</p>
            {message && <p className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700">{message}</p>}
            {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <label className="md:col-span-2 text-sm font-medium text-gray-700">Job title *<input value={form.title} onChange={event => updateField('title', event.target.value)} className="mt-1 w-full rounded-md border-gray-300" required /></label>
                <label className="text-sm font-medium text-gray-700">Company *<input value={form.company} onChange={event => updateField('company', event.target.value)} className="mt-1 w-full rounded-md border-gray-300" required /></label>
                <label className="text-sm font-medium text-gray-700">Location *<input value={form.location} onChange={event => updateField('location', event.target.value)} className="mt-1 w-full rounded-md border-gray-300" required /></label>
                <label className="text-sm font-medium text-gray-700">Job type<select value={form.type} onChange={event => updateField('type', event.target.value)} className="mt-1 w-full rounded-md border-gray-300"><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option><option>Freelance</option></select></label>
                <label className="text-sm font-medium text-gray-700">Work model<select value={form.workModel} onChange={event => updateField('workModel', event.target.value)} className="mt-1 w-full rounded-md border-gray-300"><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label>
                <label className="text-sm font-medium text-gray-700">Experience level<select value={form.experienceLevel} onChange={event => updateField('experienceLevel', event.target.value)} className="mt-1 w-full rounded-md border-gray-300"><option>Entry-level</option><option>Mid-level</option><option>Senior-level</option><option>Lead</option></select></label>
                <label className="text-sm font-medium text-gray-700">Salary display<input value={form.salary} onChange={event => updateField('salary', event.target.value)} placeholder="$90k - $120k" className="mt-1 w-full rounded-md border-gray-300" /></label>
                <label className="text-sm font-medium text-gray-700">Minimum salary<input type="number" value={form.minSalary} onChange={event => updateField('minSalary', event.target.value)} className="mt-1 w-full rounded-md border-gray-300" /></label>
                <label className="text-sm font-medium text-gray-700">Maximum salary<input type="number" value={form.maxSalary} onChange={event => updateField('maxSalary', event.target.value)} className="mt-1 w-full rounded-md border-gray-300" /></label>
                <label className="md:col-span-2 text-sm font-medium text-gray-700">Skills, comma separated<input value={form.tags} onChange={event => updateField('tags', event.target.value)} placeholder="React, TypeScript, APIs" className="mt-1 w-full rounded-md border-gray-300" /></label>
                <label className="md:col-span-2 text-sm font-medium text-gray-700">Description *<textarea value={form.description} onChange={event => updateField('description', event.target.value)} rows={6} className="mt-1 w-full rounded-md border-gray-300" required /></label>
                <button type="submit" disabled={isSaving} className="md:col-span-2 justify-self-start rounded-md bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400">{isSaving ? 'Saving...' : editJob ? 'Save Changes' : 'Submit for Approval'}</button>
            </form>
        </div>
    );
};


const ManageJobsSection: React.FC<{ onEdit: (job: Job) => void }> = ({ onEdit }) => {
    const [jobs, setJobs] = useState<Job[] | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const uid = auth.currentUser?.uid;
        if (!uid) return;
        getEmployerJobs(uid).then(setJobs).catch(loadError => {
            console.error('Failed to load jobs:', loadError);
            setError('Your jobs could not be loaded.');
        });
    }, []);

    const change = async (job: Job, action: () => Promise<unknown>, next: Job['status'] | 'deleted') => {
        setError('');
        try {
            await action();
            setJobs(current => (current || []).flatMap(item => item.docId !== job.docId ? [item] : next === 'deleted' ? [] : [{ ...item, status: next }]));
        } catch (actionError) {
            console.error('Job update failed:', actionError);
            setError('That change failed. Please try again.');
        }
    };

    return (
        <div className="bg-white p-8 rounded-lg shadow-sm">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-4">Manage Jobs</h2>
            {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {jobs === null && !error && <p className="text-gray-500">Loading...</p>}
            {jobs && jobs.length === 0 && <p className="text-gray-500">You have not posted any jobs yet.</p>}
            <div className="divide-y">
                {(jobs || []).map(job => {
                    const status = job.status || 'pending';
                    return (
                        <div key={job.docId} className="flex flex-wrap items-center justify-between gap-3 py-4">
                            <div className="min-w-0">
                                <p className="truncate font-semibold text-gray-800">{job.title}</p>
                                <p className="truncate text-sm text-gray-500">{job.company} · {job.location}</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                <span className={`px-2 py-1 text-xs font-bold rounded-full ${STATUS_BADGE[status]}`}>{STATUS_LABEL[status]}</span>
                                <button onClick={() => onEdit(job)} className="text-sm font-medium text-indigo-600 hover:text-indigo-900">Edit</button>
                                {status === 'closed'
                                    ? <button onClick={() => change(job, () => reopenJob(job.docId!), 'pending')} className="text-sm font-medium text-gray-600 hover:text-gray-900">Reopen</button>
                                    : <button onClick={() => change(job, () => closeJob(job.docId!), 'closed')} className="text-sm font-medium text-gray-600 hover:text-gray-900">Close</button>}
                                <button onClick={() => { if (window.confirm(`Delete ${job.title}?`)) change(job, () => deleteEmployerJob(job.docId!), 'deleted'); }} className="text-sm font-medium text-red-600 hover:text-red-800">Delete</button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const EMPTY_COMPANY: CompanyFields = { name: '', website: '', location: '', industry: '', size: '', about: '' };

const CompanyProfileSection: React.FC = () => {
    const [form, setForm] = useState<CompanyFields>(EMPTY_COMPANY);
    const [status, setStatus] = useState<string | null>(null);
    const [loaded, setLoaded] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const uid = auth.currentUser?.uid;
        if (!uid) return;
        getCompanyProfile(uid).then(profile => {
            if (profile) {
                const { id, status: profileStatus, ...fields } = profile;
                setForm(fields);
                setStatus(profileStatus);
            }
        }).catch(loadError => {
            console.error('Failed to load company profile:', loadError);
            setError('Your company profile could not be loaded.');
        }).finally(() => setLoaded(true));
    }, []);

    const updateField = (field: keyof CompanyFields, value: string) => setForm(current => ({ ...current, [field]: value }));

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setMessage('');
        setError('');
        const uid = auth.currentUser?.uid;
        if (!uid) {
            setError('Your session has expired. Please sign in again.');
            return;
        }
        setIsSaving(true);
        try {
            await saveCompanyProfile(uid, { ...form, name: form.name.trim() }, status !== null);
            if (status === null) setStatus('pending');
            setMessage('Company profile saved.');
        } catch (saveError) {
            console.error('Failed to save company profile:', saveError);
            setError('The profile could not be saved. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    const input = 'mt-1 w-full rounded-md border-gray-300';
    return (
        <div className="bg-white p-8 rounded-lg shadow-sm max-w-4xl">
            <div className="mb-6 flex flex-wrap items-center gap-3">
                <h2 className="text-3xl font-bold text-gray-800">Company Profile</h2>
                {status && <span className={`px-2 py-1 text-xs font-bold rounded-full ${STATUS_BADGE[status]}`}>{STATUS_LABEL[status]}</span>}
            </div>
            {message && <p className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700">{message}</p>}
            {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {loaded && (
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <label className="md:col-span-2 text-sm font-medium text-gray-700">Company name *<input value={form.name} onChange={event => updateField('name', event.target.value)} className={input} required /></label>
                    <label className="text-sm font-medium text-gray-700">Website<input value={form.website} onChange={event => updateField('website', event.target.value)} className={input} /></label>
                    <label className="text-sm font-medium text-gray-700">Location<input value={form.location} onChange={event => updateField('location', event.target.value)} className={input} /></label>
                    <label className="text-sm font-medium text-gray-700">Industry<input value={form.industry} onChange={event => updateField('industry', event.target.value)} className={input} /></label>
                    <label className="text-sm font-medium text-gray-700">Company size<input value={form.size} onChange={event => updateField('size', event.target.value)} className={input} /></label>
                    <label className="md:col-span-2 text-sm font-medium text-gray-700">About<textarea value={form.about} onChange={event => updateField('about', event.target.value)} rows={5} className={input} /></label>
                    <button type="submit" disabled={isSaving} className="md:col-span-2 justify-self-start rounded-md bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400">{isSaving ? 'Saving...' : 'Save Profile'}</button>
                </form>
            )}
        </div>
    );
};

const EmployerDashboardPage: React.FC<EmployerDashboardPageProps> = ({ user, initialSection, setInitialSection }) => {
    const [activeSection, setActiveSection] = useState(initialSection || 'dashboard-section');
    const [editingJob, setEditingJob] = useState<Job | null>(null);

    useEffect(() => {
        if (initialSection) {
            setActiveSection(initialSection);
            setInitialSection(undefined); // Clear after setting
        }
    }, [initialSection, setInitialSection]);

    const renderSection = () => {
        switch (activeSection) {
            case 'dashboard-section': return <DashboardSection user={user} />;
            case 'post-job-section': return <PostJobSection key={editingJob?.docId || 'new'} editJob={editingJob} onDone={() => { setEditingJob(null); setActiveSection('manage-jobs-section'); }} />;
            case 'manage-jobs-section': return <ManageJobsSection onEdit={job => { setEditingJob(job); setActiveSection('post-job-section'); }} />;
            case 'applications-section': return <ApplicationsSection />;
            case 'browse-resumes-section': return <BrowseResumesSection />;
            case 'messages-section': return <MessagesSection />;
            case 'company-profile-section': return <CompanyProfileSection />;
            case 'reports-analytics-section': return <PlaceholderSection title="Reports & Analytics" />;
            case 'subscriptions-section': return <PlaceholderSection title="Subscriptions" />;
            default: return <DashboardSection user={user} />;
        }
    };
    
    return (
        <div className="flex min-h-[calc(100vh-64px)] flex-col bg-slate-100 lg:flex-row">
            {/* Left Sidebar */}
            <aside className="w-full bg-white border-b border-gray-200 flex-shrink-0 p-4 lg:w-64 lg:border-b-0 lg:border-r">
                 <div className="text-center mb-8 pt-4">
                    <img src={`https://picsum.photos/seed/${user.email}/80`} alt="User Avatar" className="w-20 h-20 rounded-full mx-auto mb-2 border-2 border-indigo-200"/>
                    <h6 className="font-semibold text-gray-800">{user.fullName}</h6>
                    <span className="text-xs text-gray-500">Employer</span>
                </div>
                <nav className="flex flex-wrap gap-2 lg:block lg:space-y-2">
                    <SidebarLink icon="dashboard" label="Dashboard" sectionId="dashboard-section" activeSection={activeSection} onClick={() => setActiveSection('dashboard-section')} />
                    <SidebarLink icon="post" label="Post a Job" sectionId="post-job-section" activeSection={activeSection} onClick={() => { setEditingJob(null); setActiveSection('post-job-section'); }} />
                    <SidebarLink icon="jobs" label="Manage Jobs" sectionId="manage-jobs-section" activeSection={activeSection} onClick={() => setActiveSection('manage-jobs-section')} />
                    <SidebarLink icon="applications" label="Applications" sectionId="applications-section" activeSection={activeSection} onClick={() => setActiveSection('applications-section')} />
                    <SidebarLink icon="resumes" label="Browse Resumes" sectionId="browse-resumes-section" activeSection={activeSection} onClick={() => setActiveSection('browse-resumes-section')} />
                    <SidebarLink icon="messages" label="Messages" sectionId="messages-section" activeSection={activeSection} onClick={() => setActiveSection('messages-section')} />
                    <SidebarLink icon="profile" label="Company Profile" sectionId="company-profile-section" activeSection={activeSection} onClick={() => setActiveSection('company-profile-section')} />
                    <SidebarLink icon="reports" label="Reports" sectionId="reports-analytics-section" activeSection={activeSection} onClick={() => setActiveSection('reports-analytics-section')} />
                    <SidebarLink icon="subscriptions" label="Subscriptions" sectionId="subscriptions-section" activeSection={activeSection} onClick={() => setActiveSection('subscriptions-section')} />
                </nav>
            </aside>

            {/* Right Content Area */}
            <main key={activeSection} className="flex-1 p-4 overflow-y-auto animate-fade-in sm:p-6 lg:p-8">
                 {renderSection()}
            </main>
        </div>
    );
};

export default EmployerDashboardPage;
