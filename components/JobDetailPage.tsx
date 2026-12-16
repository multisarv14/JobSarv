import React, { useEffect, useState } from 'react';
import { Job, User, Page } from '../types';
import { getJobs } from '../services/jobService';

interface JobDetailPageProps {
    jobId: number;
    preloadedJob: Job | null;
    user: User | null;
    setCurrentPage: (page: Page) => void;
    savedJobIds: number[];
    toggleSaveJob: (jobId: number) => void;
    onBack: () => void;
}

const JobDetailPage: React.FC<JobDetailPageProps> = ({ jobId, preloadedJob, user, setCurrentPage, savedJobIds, toggleSaveJob, onBack }) => {
    const [job, setJob] = useState<Job | null>(preloadedJob);
    const [isLoading, setIsLoading] = useState(!preloadedJob);
    const [loadError, setLoadError] = useState('');

    useEffect(() => {
        if (preloadedJob) return;
        getJobs()
            .then(jobs => setJob(jobs.find(item => item.id === jobId) || null))
            .catch(error => {
                console.error('Failed to load job:', error);
                setLoadError('This job could not be loaded right now. Please try again later.');
            })
            .finally(() => setIsLoading(false));
    }, [jobId, preloadedJob]);

    const backLink = (
        <button onClick={onBack} className="mb-6 text-sm font-medium text-orange-600 hover:text-orange-700">&larr; Back to all jobs</button>
    );

    if (isLoading) {
        return <div className="max-w-4xl mx-auto py-12 px-4">{backLink}<p className="text-gray-600">Loading job...</p></div>;
    }
    if (!job) {
        return (
            <div className="max-w-4xl mx-auto py-12 px-4">
                {backLink}
                <div className="bg-white text-center p-12 rounded-lg shadow-md">
                    <h1 className="text-xl font-semibold text-gray-800">{loadError ? 'Unable to load job' : 'Job not found'}</h1>
                    <p className="mt-2 text-gray-500">{loadError || 'This job may have been closed or removed.'}</p>
                </div>
            </div>
        );
    }

    const isSaved = savedJobIds.includes(job.id);

    const handleApply = () => {
        if (user) {
            alert(`Successfully applied for ${job.title} at ${job.company}!`);
        } else {
            setCurrentPage(Page.Login);
        }
    };

    const handleSave = () => {
        if (user) {
            toggleSaveJob(job.id);
        } else {
            setCurrentPage(Page.Login);
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
            {backLink}
            <div className="bg-white rounded-xl shadow-md border border-gray-200">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 p-6 border-b">
                    <div className="flex items-center space-x-4">
                        <img src={job.logo} alt={`${job.company} logo`} className="w-16 h-16 rounded-lg object-cover border" />
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
                            <p className="text-gray-600">{job.company} &middot; {job.location}</p>
                            <p className="text-gray-800 font-bold text-lg mt-1">{job.salary}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleSave}
                            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${isSaved ? 'text-indigo-700 bg-indigo-100 hover:bg-indigo-200' : 'text-gray-600 bg-white border border-gray-300 hover:bg-gray-100'}`}
                        >
                            {isSaved ? 'Saved' : 'Save Job'}
                        </button>
                        <button onClick={handleApply} className="px-5 py-2 text-sm font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700 transition-colors shadow-sm">
                            Apply Now
                        </button>
                    </div>
                </div>
                <div className="p-6">
                    <div className="flex flex-wrap gap-2 mb-6">
                        <span className="bg-gray-100 text-gray-800 px-3 py-1 text-sm font-medium rounded-full">{job.workModel}</span>
                        <span className="bg-gray-100 text-gray-800 px-3 py-1 text-sm font-medium rounded-full">{job.type}</span>
                        <span className="bg-gray-100 text-gray-800 px-3 py-1 text-sm font-medium rounded-full">{job.experienceLevel}</span>
                        {job.tags.map(tag => (
                            <span key={tag} className="bg-indigo-50 text-indigo-700 px-3 py-1 text-sm font-medium rounded-full">{tag}</span>
                        ))}
                    </div>
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Job Description</h2>
                    <div className="text-gray-700 whitespace-pre-wrap">{job.description}</div>
                </div>
            </div>
        </div>
    );
};

export default JobDetailPage;
