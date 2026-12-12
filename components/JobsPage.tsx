import React, { useState, useMemo, useEffect } from 'react';
import { Job, Resume, User, Page } from '../types';
import { MOCK_JOBS } from '../constants';
import { getJobs } from '../services/jobService';
import JobCard from './JobCard';

interface JobsPageProps {
    resume: Resume;
    user: User | null;
    setCurrentPage: (page: Page) => void;
    savedJobIds: number[];
    toggleSaveJob: (jobId: number) => void;
    setSelectedJobForResume: (job: Job) => void;
    setSelectedJobForModal: (job: Job) => void;
}

const salaryRanges = {
  'All': 'All Ranges',
  '0-60000': '< $60k',
  '60000-100000': '$60k - $100k',
  '100000-150000': '$100k - $150k',
  '150000-9999999': '> $150k',
};


const JobsPage: React.FC<JobsPageProps> = ({ resume, user, setCurrentPage, savedJobIds, toggleSaveJob, setSelectedJobForResume, setSelectedJobForModal }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [location, setLocation] = useState('');
    const [jobType, setJobType] = useState('All');
    const [workModel, setWorkModel] = useState('All');
    const [experienceLevel, setExperienceLevel] = useState('All');
    const [salaryRange, setSalaryRange] = useState('All');
    const [jobs, setJobs] = useState<Job[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

    useEffect(() => {
        getJobs()
            .then(loadedJobs => setJobs(loadedJobs.length > 0 ? loadedJobs : MOCK_JOBS))
            .catch(error => {
                console.error('Failed to load jobs:', error);
                setLoadError('Jobs could not be loaded right now. Please try again later.');
            })
            .finally(() => setIsLoading(false));
    }, []);

    const filteredJobs = useMemo(() => {
        return jobs.filter(job => {
            const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) || job.company.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesLocation = job.location.toLowerCase().includes(location.toLowerCase());
            const matchesType = jobType === 'All' || job.type === jobType;
            const matchesWorkModel = workModel === 'All' || job.workModel === workModel;
            const matchesExperience = experienceLevel === 'All' || job.experienceLevel === experienceLevel;
            const matchesSalary = salaryRange === 'All' || (() => {
                const [min, max] = salaryRange.split('-').map(Number);
                return job.maxSalary >= min && job.minSalary <= max;
            })();

            return matchesSearch && matchesLocation && matchesType && matchesWorkModel && matchesExperience && matchesSalary;
        });
    }, [jobs, searchTerm, location, jobType, workModel, experienceLevel, salaryRange]);
    
    const handleTailorResume = (job: Job) => {
        setSelectedJobForResume(job);
        setCurrentPage(Page.ResumeBuilder);
    };

    return (
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-extrabold text-gray-900">Find Your Dream Job</h1>
                <p className="mt-4 text-lg text-gray-600">Search through thousands of open positions worldwide.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Filters Sidebar */}
                <aside className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-lg shadow-md sticky top-24">
                        <h3 className="text-lg font-semibold text-gray-900 border-b pb-4">Filter Jobs</h3>
                        <div className="space-y-6 mt-4">
                            <div>
                                <label htmlFor="search" className="block text-sm font-medium text-gray-700">Job Title or Company</label>
                                <input
                                    type="text"
                                    id="search"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="e.g., React Developer"
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label htmlFor="location" className="block text-sm font-medium text-gray-700">Location</label>
                                <input
                                    type="text"
                                    id="location"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    placeholder="e.g., San Francisco"
                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label htmlFor="jobType" className="block text-sm font-medium text-gray-700">Job Type</label>
                                <select
                                    id="jobType"
                                    value={jobType}
                                    onChange={(e) => setJobType(e.target.value)}
                                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm rounded-md"
                                >
                                    <option>All</option>
                                    <option>Full-time</option>
                                    <option>Part-time</option>
                                    <option>Contract</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="workModel" className="block text-sm font-medium text-gray-700">Work Model</label>
                                <select
                                    id="workModel"
                                    value={workModel}
                                    onChange={(e) => setWorkModel(e.target.value)}
                                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm rounded-md"
                                >
                                    <option>All</option>
                                    <option>On-site</option>
                                    <option>Hybrid</option>
                                    <option>Remote</option>
                                </select>
                            </div>
                             <div>
                                <label htmlFor="experienceLevel" className="block text-sm font-medium text-gray-700">Experience Level</label>
                                <select
                                    id="experienceLevel"
                                    value={experienceLevel}
                                    onChange={(e) => setExperienceLevel(e.target.value)}
                                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm rounded-md"
                                >
                                    <option>All</option>
                                    <option>Entry-level</option>
                                    <option>Mid-level</option>
                                    <option>Senior-level</option>
                                    <option>Lead</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="salaryRange" className="block text-sm font-medium text-gray-700">Salary Range</label>
                                <select
                                    id="salaryRange"
                                    value={salaryRange}
                                    onChange={(e) => setSalaryRange(e.target.value)}
                                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm rounded-md"
                                >
                                    {Object.entries(salaryRanges).map(([key, value]) => (
                                        <option key={key} value={key}>{value}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Job Listings */}
                <main className="lg:col-span-3 space-y-6">
                     <div className="bg-white p-4 rounded-lg shadow-md flex items-center justify-between flex-wrap gap-4">
                        <p className="text-gray-700 font-medium">Found {filteredJobs.length} jobs.</p>
                    </div>
                    
                    {isLoading ? (
                        <div className="bg-white text-center p-12 rounded-lg shadow-md">
                            <p className="text-gray-600">Loading jobs...</p>
                        </div>
                    ) : loadError ? (
                        <div className="bg-white text-center p-12 rounded-lg shadow-md">
                            <h3 className="text-xl font-semibold text-gray-800">Unable to load jobs</h3>
                            <p className="mt-2 text-gray-500">{loadError}</p>
                        </div>
                    ) : filteredJobs.length > 0 ? (
                        filteredJobs.map(job => <JobCard key={job.id} job={job} user={user} setCurrentPage={setCurrentPage} savedJobIds={savedJobIds} toggleSaveJob={toggleSaveJob} onTailorResume={handleTailorResume} onViewDetails={setSelectedJobForModal} />)
                    ) : (
                        <div className="bg-white text-center p-12 rounded-lg shadow-md">
                            <h3 className="text-xl font-semibold text-gray-800">No jobs found</h3>
                            <p className="mt-2 text-gray-500">Try adjusting your search filters to find what you're looking for.</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default JobsPage;