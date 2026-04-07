import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPublicJobs, reset } from '../../features/jobs/jobSlice';
import { Search, Filter, Star, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const BrowseJobs = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedBudgets, setSelectedBudgets] = useState([]);
    const dispatch = useDispatch();
    const { jobs, isLoading, isError, message } = useSelector((state) => state.jobs);

    useEffect(() => {
        dispatch(fetchPublicJobs());
        return () => { dispatch(reset()); };
    }, [dispatch]);

    const toggleCategory = (category) => {
        setSelectedCategories(prev =>
            prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
        );
    };

    const toggleBudget = (range) => {
        setSelectedBudgets(prev =>
            prev.includes(range) ? prev.filter(r => r !== range) : [...prev, range]
        );
    };

    const filteredJobs = jobs.filter((job) => {
        const matchesSearch = job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            job.requiredSkills?.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(job.category);

        const matchesBudget = selectedBudgets.length === 0 || selectedBudgets.some(range => {
            if (range === 'Less than $500') return job.budget < 500;
            if (range === '$500 - $1k') return job.budget >= 500 && job.budget <= 1000;
            if (range === '$1k - $5k') return job.budget > 1000 && job.budget <= 5000;
            if (range === '$5k+') return job.budget > 5000;
            return true;
        });

        return matchesSearch && matchesCategory && matchesBudget;
    });

    const formatDate = (dateStr) => {
        try {
            return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
        } catch {
            return 'Recently';
        }
    };

    return (
        <div className="w-full bg-[#f9f9f9] min-h-screen py-8">
            <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
                <div className="bg-white p-8 md:p-12 mb-8 rounded-[4px] border border-border shadow-sm">
                    <div className="relative z-10">
                        <h1 className="text-3xl font-bold text-textDark mb-3 tracking-tight">Available Gigs & Jobs</h1>
                        <p className="text-textMuted text-lg mb-8 max-w-2xl">Find freelance jobs that match your skills.</p>

                        <div className="flex flex-col md:flex-row gap-4 max-w-4xl">
                            <div className="relative flex-grow">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-textMuted">
                                    <Search size={20} />
                                </span>
                                <input
                                    type="text"
                                    placeholder="Search by keywords, skills, or titles..."
                                    className="w-full pl-12 pr-4 py-3 rounded-[4px] bg-white border border-[#c5c6c9] text-textDark focus:border-textDark focus:ring-0 transition-all"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <button className="btn-secondary flex items-center gap-2 justify-center px-6">
                                <Filter size={20} /> Filters
                            </button>
                            <button className="bg-primary hover:bg-primaryHover text-white font-bold rounded-[4px] px-8 py-3 transition-colors">
                                Search
                            </button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar Filters */}
                    <div className="hidden lg:block space-y-6">
                        <div className="bg-white p-6 rounded-[4px] border border-border shadow-sm">
                            <h3 className="text-lg font-bold text-textDark mb-4 border-b border-border pb-2">Category</h3>
                            <div className="space-y-3">
                                {[
                                    'Web Development', 'Mobile Apps', 'Software Development', 'AI Services',
                                    'UI/UX Design', 'Design', 'Logo Design', 'Illustration',
                                    'Digital Marketing', 'Writing', 'Video & Animation', 'Music & Audio',
                                    'Business', 'Data Science', 'Cybersecurity', 'Game Development',
                                    'Cloud Computing', 'DevOps', 'Quality Assurance', 'Translation',
                                    'Legal Consulting', 'Sales'
                                ].map((cat, i) => (
                                    <label key={i} className="flex items-center gap-3 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            className="w-4 h-4 rounded border-[#c5c6c9] bg-white text-primary focus:ring-primary cursor-pointer"
                                            checked={selectedCategories.includes(cat)}
                                            onChange={() => toggleCategory(cat)}
                                        />
                                        <span className={`text-sm transition-colors ${selectedCategories.includes(cat) ? 'text-textDark font-bold' : 'text-textMuted group-hover:text-textDark'}`}>{cat}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-[4px] border border-border shadow-sm">
                            <h3 className="text-lg font-bold text-textDark mb-4 border-b border-border pb-2">Budget</h3>
                            <div className="space-y-3">
                                {['Less than $500', '$500 - $1k', '$1k - $5k', '$5k+'].map((range, i) => (
                                    <label key={i} className="flex items-center gap-3 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            className="w-4 h-4 rounded border-[#c5c6c9] bg-white text-primary focus:ring-primary cursor-pointer"
                                            checked={selectedBudgets.includes(range)}
                                            onChange={() => toggleBudget(range)}
                                        />
                                        <span className={`text-sm transition-colors ${selectedBudgets.includes(range) ? 'text-textDark font-bold' : 'text-textMuted group-hover:text-textDark'}`}>{range}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Job Listings */}
                    <div className="lg:col-span-3 space-y-6">
                        {isLoading && (
                            <div className="bg-white p-12 text-center rounded-[4px] border border-border shadow-sm">
                                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                                <p className="text-[#62646a]">Loading jobs...</p>
                            </div>
                        )}

                        {isError && (
                            <div className="bg-white p-8 text-center rounded-[4px] border border-danger shadow-sm">
                                <p className="text-danger font-bold">Error loading jobs: {message}</p>
                                <button onClick={() => dispatch(fetchPublicJobs())} className="mt-4 bg-primary hover:bg-primaryHover text-white font-bold rounded-[4px] px-6 py-2 transition-colors">
                                    Retry
                                </button>
                            </div>
                        )}

                        {!isLoading && !isError && filteredJobs.length === 0 && (
                            <div className="bg-white p-12 text-center rounded-[4px] border border-border shadow-sm">
                                <p className="text-[#62646a] text-lg">No jobs found. Check back later!</p>
                            </div>
                        )}

                        {!isLoading && [...filteredJobs]
                            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                            .map((job) => (
                                <div key={job.id} className="bg-white p-6 md:p-8 hover:shadow-card transition-shadow group rounded-[4px] border border-border">
                                    <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-4">
                                        <div>
                                            <h3 className="text-2xl font-bold text-textDark mb-2 group-hover:text-primary transition-colors cursor-pointer tracking-tight">
                                                {job.title}
                                            </h3>
                                            <p className="text-[#62646a] text-sm mb-4 leading-relaxed line-clamp-2">
                                                {job.description}
                                            </p>
                                        </div>
                                        <div className="flex-shrink-0 text-left md:text-right">
                                            <div className="text-2xl font-bold text-textDark mb-1">${job.budget}</div>
                                            <div className="text-textMuted text-sm">Fixed Price</div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 mb-6">
                                        {(job.requiredSkills || []).map((skill, i) => (
                                            <span key={i} className="px-3 py-1 bg-[#f5f5f5] text-[#62646a] border border-[#e4e5e7] rounded-full text-xs font-semibold">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pt-4 border-t border-border">
                                        <div className="flex flex-wrap items-center gap-4 md:gap-6 text-sm">
                                            <span className="flex items-center gap-1.5 text-[#62646a]">
                                                <Clock size={16} /> {formatDate(job.createdAt)}
                                            </span>
                                            <span className="flex items-center gap-1.5 text-[#62646a]">
                                                <span className="font-bold text-textDark">{job.category || 'General'}</span>
                                            </span>
                                        </div>
                                        <Link to={`/freelancer/job/${job.id}/apply`} className="bg-[#222325] border border-transparent text-white font-semibold hover:bg-black transition-colors py-2.5 px-6 rounded-[4px] inline-flex items-center justify-center">
                                            Submit Proposal
                                        </Link>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BrowseJobs;
