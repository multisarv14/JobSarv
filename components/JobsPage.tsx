import React, { useState, useMemo, useEffect } from 'react';
import { Job, Resume, User, Page } from '../types';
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

const PAGE_SIZE = 10;
const LAKH = 100000;

// Salary filter in LPA (lakh rupees per year). Job min/max salary are stored in rupees per year.
const salaryRanges: Record<string, string> = {
    'All': 'Any salary',
    '0-3': 'Up to ₹3 LPA',
    '3-6': '₹3 - 6 LPA',
    '6-10': '₹6 - 10 LPA',
    '10-20': '₹10 - 20 LPA',
    '20-1000': '₹20 LPA and above',
};

const sortOptions: Record<string, string> = {
    newest: 'Newest first',
    salaryHigh: 'Salary: high to low',
    salaryLow: 'Salary: low to high',
};

// Locations are saved as "City, State"; a single value is treated as the city.
const parseLocation = (location: string) => {
    const parts = location.split(',').map(part => part.trim()).filter(Boolean);
    return { city: parts[0] || '', state: parts.length > 1 ? parts[parts.length - 1] : '' };
};

const unique = (values: string[]) => Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b));

const selectClass = 'mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm rounded-md';

const JobsPage: React.FC<JobsPageProps> = ({ resume, user, setCurrentPage, savedJobIds, toggleSaveJob, setSelectedJobForResume, setSelectedJobForModal }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [state, setState] = useState('All');
    const [city, setCity] = useState('All');
    const [jobType, setJobType] = useState('All');
    const [workModel, setWorkModel] = useState('All');
    const [experienceLevel, setExperienceLevel] = useState('All');
    const [salaryRange, setSalaryRange] = useState('All');
    const [sortBy, setSortBy] = useState('newest');
    const [page, setPage] = useState(1);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

    useEffect(() => {
        getJobs()
            .then(setJobs)
            .catch(error => {
                console.error('Failed to load jobs:', error);
                setLoadError('Jobs could not be loaded right now. Please try again later.');
            })
            .finally(() => setIsLoading(false));
    }, []);

    const states = useMemo(() => unique(jobs.map(job => parseLocation(job.location).state)), [jobs]);
    const cities = useMemo(() => unique(
        jobs
            .filter(job => state === 'All' || parseLocation(job.location).state === state)
            .map(job => parseLocation(job.location).city)
    ), [jobs, state]);

    const filteredJobs = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        const result = jobs.filter(job => {
            const loc = parseLocation(job.location);
            const matchesSearch = !term || job.title.toLowerCase().includes(term) || job.company.toLowerCase().includes(term);
            const matchesState = state === 'All' || loc.state === state;
            const matchesCity = city === 'All' || loc.city === city;
            const matchesType = jobType === 'All' || job.type === jobType;
            const matchesWorkModel = workModel === 'All' || job.workModel === workModel;
            const matchesExperience = experienceLevel === 'All' || job.experienceLevel === experienceLevel;
            const matchesSalary = salaryRange === 'All' || (() => {
                const [min, max] = salaryRange.split('-').map(Number);
                return job.maxSalary >= min * LAKH && job.minSalary <= max * LAKH;
            })();
            return matchesSearch && matchesState && matchesCity && matchesType && matchesWorkModel && matchesExperience && matchesSalary;
        });
        return result.sort((a, b) => {
            if (sortBy === 'salaryHigh') return b.maxSalary - a.maxSalary;
            if (sortBy === 'salaryLow') return a.minSalary - b.minSalary;
            return b.id - a.id;
        });
    }, [jobs, searchTerm, state, city, jobType, workModel, experienceLevel, salaryRange, sortBy]);

    const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE));
    const currentPageNumber = Math.min(page, totalPages);
    const visibleJobs = filteredJobs.slice((currentPageNumber - 1) * PAGE_SIZE, currentPageNumber * PAGE_SIZE);

    // Any filter or sort change goes back to the first page.
    const withReset = <T,>(setter: (value: T) => void) => (value: T) => { setter(value); setPage(1); };

    const hasActiveFilters = searchTerm !== '' || state !== 'All' || city !== 'All' || jobType !== 'All'
        || workModel !== 'All' || experienceLevel !== 'All' || salaryRange !== 'All';

    const clearFilters = () => {
        setSearchTerm(''); setState('All'); setCity('All'); setJobType('All');
        setWorkModel('All'); setExperienceLevel('All'); setSalaryRange('All'); setPage(1);
    };

    const handleTailorResume = (job: Job) => {
        setSelectedJobForResume(job);
        setCurrentPage(Page.ResumeBuilder);
    };

    const goToPage = (next: number) => {
        setPage(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const field = (id: string, label: string, value: string, onChange: (value: string) => void, options: [string, string][]) => (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-700">{label}</label>
            <select id={id} value={value} onChange={e => onChange(e.target.value)} className={selectClass}>
                {options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}
            </select>
        </div>
    );
    const plain = (values: string[]): [string, string][] => values.map(v => [v, v]);

    const filterPanel = (
        <div className="space-y-5">
            <div>
                <label htmlFor="search" className="block text-sm font-medium text-gray-700">Job title or company</label>
                <input
                    type="text"
                    id="search"
                    value={searchTerm}
                    onChange={e => { setSearchTerm(e.target.value); setPage(1); }}
                    placeholder="e.g., React Developer"
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                />
            </div>
            {field('state', 'State', state, v => { setState(v); setCity('All'); setPage(1); }, [['All', 'All states'], ...plain(states)])}
            {field('city', 'City', city, withReset(setCity), [['All', 'All cities'], ...plain(cities)])}
            {field('workModel', 'Work model', workModel, withReset(setWorkModel), plain(['All', 'On-site', 'Hybrid', 'Remote']))}
            {field('salaryRange', 'Salary (LPA)', salaryRange, withReset(setSalaryRange), Object.entries(salaryRanges))}
            {field('jobType', 'Job type', jobType, withReset(setJobType), plain(['All', 'Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance']))}
            {field('experienceLevel', 'Experience level', experienceLevel, withReset(setExperienceLevel), plain(['All', 'Entry-level', 'Mid-level', 'Senior-level', 'Lead']))}
            <button
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="w-full px-4 py-2 text-sm font-medium text-orange-700 bg-orange-50 rounded-lg hover:bg-orange-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Clear filters
            </button>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8 animate-fade-in">
            <div className="text-center mb-8 sm:mb-12">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">Find Your Next Job in India</h1>
                <p className="mt-4 text-lg text-gray-600">Filter by state, city, work model and salary in LPA.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Desktop filters */}
                <aside className="hidden lg:block lg:col-span-1">
                    <div className="bg-white p-6 rounded-lg shadow-md sticky top-24">
                        <h2 className="text-lg font-semibold text-gray-900 border-b pb-4 mb-4">Filter Jobs</h2>
                        {filterPanel}
                    </div>
                </aside>

                {/* Mobile filter drawer */}
                {drawerOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filter jobs">
                        <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setDrawerOpen(false)} />
                        <div className="absolute inset-y-0 left-0 w-80 max-w-[85%] bg-white shadow-xl flex flex-col">
                            <div className="flex items-center justify-between p-4 border-b">
                                <h2 className="text-lg font-semibold text-gray-900">Filter Jobs</h2>
                                <button onClick={() => setDrawerOpen(false)} className="p-2 text-gray-500 hover:text-gray-700" aria-label="Close filters">✕</button>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4">{filterPanel}</div>
                            <div className="p-4 border-t">
                                <button onClick={() => setDrawerOpen(false)} className="w-full px-4 py-2 text-sm font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700">
                                    Show {filteredJobs.length} {filteredJobs.length === 1 ? 'job' : 'jobs'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Job listings */}
                <main className="lg:col-span-3 space-y-6">
                    <div className="bg-white p-4 rounded-lg shadow-md flex items-center justify-between flex-wrap gap-4">
                        <p className="text-gray-700 font-medium">
                            {isLoading ? 'Loading jobs...' : `${filteredJobs.length} ${filteredJobs.length === 1 ? 'job' : 'jobs'} found`}
                        </p>
                        <div className="flex items-center gap-3">
                            <button onClick={() => setDrawerOpen(true)} className="lg:hidden px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                                Filters{hasActiveFilters ? ' •' : ''}
                            </button>
                            <label htmlFor="sortBy" className="sr-only">Sort by</label>
                            <select
                                id="sortBy"
                                value={sortBy}
                                onChange={e => { setSortBy(e.target.value); setPage(1); }}
                                className="pl-3 pr-10 py-2 text-sm border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                            >
                                {Object.entries(sortOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                            </select>
                        </div>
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
                        <>
                            {visibleJobs.map(job => <JobCard key={job.id} job={job} user={user} setCurrentPage={setCurrentPage} savedJobIds={savedJobIds} toggleSaveJob={toggleSaveJob} onTailorResume={handleTailorResume} onViewDetails={setSelectedJobForModal} />)}
                            {totalPages > 1 && (
                                <nav className="flex items-center justify-between bg-white p-4 rounded-lg shadow-md" aria-label="Pagination">
                                    <button onClick={() => goToPage(currentPageNumber - 1)} disabled={currentPageNumber === 1} className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50">Previous</button>
                                    <span className="text-sm text-gray-600">Page {currentPageNumber} of {totalPages}</span>
                                    <button onClick={() => goToPage(currentPageNumber + 1)} disabled={currentPageNumber === totalPages} className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50">Next</button>
                                </nav>
                            )}
                        </>
                    ) : (
                        <div className="bg-white text-center p-12 rounded-lg shadow-md">
                            <h3 className="text-xl font-semibold text-gray-800">No jobs found</h3>
                            <p className="mt-2 text-gray-500">
                                {jobs.length === 0 ? 'No jobs have been posted yet. Please check back soon.' : 'Change or clear your filters to see more jobs.'}
                            </p>
                            {hasActiveFilters && (
                                <button onClick={clearFilters} className="mt-4 px-5 py-2 text-sm font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700">Clear filters</button>
                            )}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default JobsPage;
