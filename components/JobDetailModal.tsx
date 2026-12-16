import React, { useEffect, useState } from 'react';
import { Job, User, Page } from '../types';
import { auth } from '../services/firebase';
import { applyToJob, hasApplied, MAX_RESUME_BYTES } from '../services/applicationService';

interface JobDetailModalProps {
    job: Job | null;
    user: User | null;
    onClose: () => void;
    setCurrentPage: (page: Page) => void;
    savedJobIds: number[];
    toggleSaveJob: (jobId: number) => void;
}

const WorkModelIcon: React.FC<{ model: Job['workModel'] }> = ({ model }) => {
    const icons = {
        Remote: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" /></svg>,
        Hybrid: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a5 5 0 00-5 5v1h10V7a5 5 0 00-5-5zM2 13a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 01-2 2H4a2 2 0 01-2-2v-2z" /></svg>,
        'On-site': <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1h2v2H7V5zm2 4H7v2h2V9zm2-4h2v2h-2V5zm2 4h-2v2h2V9z" clipRule="evenodd" /></svg>,
    };
    return icons[model] || null;
};

const JobDetailModal: React.FC<JobDetailModalProps> = ({ job, user, onClose, setCurrentPage, savedJobIds, toggleSaveJob }) => {
    const [showForm, setShowForm] = useState(false);
    const [alreadyApplied, setAlreadyApplied] = useState(false);
    const [applied, setApplied] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [phone, setPhone] = useState('');
    const [coverNote, setCoverNote] = useState('');
    const [resumeFile, setResumeFile] = useState<File | null>(null);

    const jobKey = job?.docId ?? '';
    useEffect(() => {
        setShowForm(false);
        setApplied(false);
        setError('');
        setPhone('');
        setCoverNote('');
        setResumeFile(null);
        setAlreadyApplied(false);
        const uid = auth.currentUser?.uid;
        if (job && user?.role === 'seeker' && uid && job.docId) {
            hasApplied(job, uid).then(setAlreadyApplied).catch(err => console.error('Failed to check application', err));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [jobKey, user?.email]);

    if (!job) return null;

    const isSaved = savedJobIds.includes(job.id);
    const canApply = !!job.docId && !!job.employerId;

    const handleApply = () => {
        if (!user) {
            setCurrentPage(Page.Login);
            onClose();
            return;
        }
        if (user.role !== 'seeker') {
            setError('Only job seeker accounts can apply for jobs.');
            return;
        }
        setError('');
        setShowForm(true);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;
        if (file && file.size > MAX_RESUME_BYTES) {
            setError('Resume must be 5 MB or smaller.');
            event.target.value = '';
            setResumeFile(null);
            return;
        }
        setError('');
        setResumeFile(file);
    };

    const handleSubmitApplication = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!user) return;
        setSubmitting(true);
        setError('');
        try {
            await applyToJob({ job, fullName: user.fullName, email: user.email, phone, coverNote, resumeFile });
            setApplied(true);
            setAlreadyApplied(true);
            setShowForm(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not submit your application. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleSave = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (user) {
            toggleSaveJob(job.id);
        } else {
            setCurrentPage(Page.Login);
            onClose();
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 transition-opacity duration-300 animate-fade-in"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-start justify-between p-6 border-b">
                    <div className="flex items-center space-x-4">
                        <img src={job.logo} alt={`${job.company} logo`} className="w-16 h-16 rounded-lg object-cover border" />
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">{job.title}</h2>
                            <p className="text-gray-600">{job.company} &middot; {job.location}</p>
                            <p className="text-gray-800 font-bold text-lg mt-1">{job.salary}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 rounded-full hover:bg-gray-100 hover:text-gray-600">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                {/* Body */}
                <div className="p-6 overflow-y-auto">
                    <div className="flex flex-wrap gap-2 mb-6">
                        <span className="flex items-center bg-gray-100 text-gray-800 px-3 py-1 text-sm font-medium rounded-full"><WorkModelIcon model={job.workModel} /> {job.workModel}</span>
                        <span className="bg-gray-100 text-gray-800 px-3 py-1 text-sm font-medium rounded-full">{job.type}</span>
                        {job.tags.map(tag => (
                            <span key={tag} className="bg-indigo-50 text-indigo-700 px-3 py-1 text-sm font-medium rounded-full">{tag}</span>
                        ))}
                    </div>

                    <h3 className="text-xl font-bold text-gray-800 mb-2">Job Description</h3>
                    <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                        {job.description}
                    </div>

                    {applied && (
                        <div className="mt-6 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                            Application submitted. Track its status under Applications in your dashboard.
                        </div>
                    )}

                    {showForm && (
                        <form onSubmit={handleSubmitApplication} className="mt-6 space-y-4 rounded-lg border border-indigo-100 bg-indigo-50/50 p-4">
                            <h3 className="text-lg font-bold text-gray-800">Apply for {job.title}</h3>
                            <p className="text-sm text-gray-600">Your name and email ({user?.fullName}, {user?.email}) are sent from your profile. Add a resume to stand out.</p>
                            <label className="block text-sm font-medium text-gray-700">Phone
                                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="mt-1 w-full rounded-md border border-gray-300 p-2" />
                            </label>
                            <label className="block text-sm font-medium text-gray-700">Resume (PDF, DOC or DOCX, up to 5 MB, optional)
                                <input type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={handleFileChange} className="mt-1 block w-full text-sm" />
                            </label>
                            <label className="block text-sm font-medium text-gray-700">Cover note (optional)
                                <textarea rows={3} maxLength={1000} value={coverNote} onChange={e => setCoverNote(e.target.value)} className="mt-1 w-full rounded-md border border-gray-300 p-2" />
                            </label>
                            <div className="flex gap-3">
                                <button type="submit" disabled={submitting} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
                                    {submitting ? 'Submitting...' : 'Submit application'}
                                </button>
                                <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100">Cancel</button>
                            </div>
                        </form>
                    )}

                    {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end p-4 border-t mt-auto bg-gray-50 rounded-b-xl gap-3">
                     <button
                        onClick={handleSave}
                        className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${isSaved ? 'text-indigo-700 bg-indigo-100 hover:bg-indigo-200' : 'text-gray-600 bg-white border border-gray-300 hover:bg-gray-100'}`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill={isSaved ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                        </svg>
                        {isSaved ? 'Saved' : 'Save Job'}
                    </button>
                    <button
                        onClick={handleApply}
                        disabled={alreadyApplied || !canApply || showForm}
                        title={!canApply ? 'Sample listing - applications are not available' : undefined}
                        className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm hover:shadow-md disabled:bg-gray-300 disabled:shadow-none disabled:cursor-not-allowed"
                    >
                        {alreadyApplied ? 'Applied' : 'Apply Now'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default JobDetailModal;
