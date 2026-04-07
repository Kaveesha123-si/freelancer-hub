import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchClientJobs, deleteJob, updateJob, reset as resetJobs } from '../../features/jobs/jobSlice';
import { fetchClientContracts, createDirectContract, reset as resetContracts } from '../../features/contracts/contractSlice';
import { getUnreadCount } from '../../features/messages/messageSlice';
import {
    Briefcase, FileText, CheckCircle, Clock, Star, Edit, Trash2, X, Save,
    Search, User, ArrowRight, Zap, Award, Plus, Layout, Users, TrendingUp,
    ShieldCheck, DollarSign, Calendar
} from 'lucide-react';
import { getFeaturedFreelancers, reset as resetAI } from '../../features/ai/aiSlice';
import { formatDistanceToNow } from 'date-fns';
import ChatBox from '../../components/chat/ChatBox';
import { MessageSquare } from 'lucide-react';

const FALLBACK_FREELANCERS = [
    {
        freelancerId: 'f1',
        name: 'Kaveesha P.',
        role: 'Expert React Developer',
        rating: 4.9,
        completedJobs: 42,
        hourlyRate: 45,
        experienceYears: 6,
        matchedSkills: ['React', 'Tailwind', 'Next.js'],
        avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
        freelancerId: 'f2',
        name: 'Sarah J.',
        role: 'UI/UX Designer',
        rating: 4.8,
        completedJobs: 28,
        hourlyRate: 35,
        experienceYears: 4,
        matchedSkills: ['Figma', 'UI Design', 'Glassmorphism'],
        avatar: 'https://images.pexels.com/photos/1181682/pexels-photo-1181682.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
        freelancerId: 'f3',
        name: 'Michael C.',
        role: 'Full Stack Engineer',
        rating: 4.7,
        completedJobs: 35,
        hourlyRate: 55,
        experienceYears: 7,
        matchedSkills: ['Node.js', 'PostgreSQL', 'Express'],
        avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
        freelancerId: 'f4',
        name: 'Ayesha W.',
        role: 'AI/ML Specialist',
        rating: 5.0,
        completedJobs: 15,
        hourlyRate: 65,
        experienceYears: 5,
        matchedSkills: ['Python', 'AI/ML', 'NLP'],
        avatar: 'https://images.pexels.com/photos/3762800/pexels-photo-3762800.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
        freelancerId: 'f5',
        name: 'David K.',
        role: 'Senior Web Developer',
        rating: 4.6,
        completedJobs: 50,
        hourlyRate: 40,
        experienceYears: 8,
        matchedSkills: ['Vue.js', 'PHP', 'Laravel'],
        avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
        freelancerId: 'f6',
        name: 'Elena R.',
        role: 'Creative Director',
        rating: 5.0,
        completedJobs: 12,
        hourlyRate: 90,
        experienceYears: 12,
        matchedSkills: ['Branding', 'Art Direction', 'Strategy'],
        avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150'
    }
];

const StatCard = ({ label, value, icon, gradient }) => (
    <div className={`bg-white p-6 rounded-xl border border-border/60 shadow-sm relative overflow-hidden group hover:shadow-md transition-all`}>
        <div className={`absolute top-0 right-0 w-24 h-24 opacity-[0.03] -translate-y-8 translate-x-8 rounded-full ${gradient}`}></div>
        <div className="flex items-center gap-5 relative z-10">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white shadow-lg ${gradient}`}>
                {icon}
            </div>
            <div>
                <p className="text-[#62646a] text-xs font-bold uppercase tracking-widest">{label}</p>
                <h3 className="text-2xl font-black text-textDark mt-0.5">{value}</h3>
            </div>
        </div>
    </div>
);

const SectionHeader = ({ title, subtitle, icon, action }) => (
    <div className="flex justify-between items-end mb-6">
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                {icon}
            </div>
            <div>
                <h2 className="text-xl font-black text-textDark tracking-tight">{title}</h2>
                <p className="text-xs text-[#62646a] font-medium tracking-wide uppercase mt-0.5">{subtitle}</p>
            </div>
        </div>
        {action}
    </div>
);

const ClientDashboard = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const { jobs, isLoading: jobsLoading } = useSelector((state) => state.jobs);
    const { contracts, isLoading: contractsLoading } = useSelector((state) => state.contracts);
    const { recommendations, isLoading: aiLoading } = useSelector((state) => state.ai);
    const { unreadCounts } = useSelector((state) => state.messages);
    const [minRating, setMinRating] = useState(0);
    const [minExp, setMinExp] = useState(0);
    const [showFilters, setShowFilters] = useState(false);

    const [editingJob, setEditingJob] = useState(null);
    const [editForm, setEditForm] = useState({ title: '', description: '', budget: '', category: '' });
    const [selectedChatContract, setSelectedChatContract] = useState(null);

    const [hiringFreelancer, setHiringFreelancer] = useState(null);
    const [hireForm, setHireForm] = useState({ jobTitle: '', agreedBudget: '' });
    const [hireSuccess, setHireSuccess] = useState(false);

    useEffect(() => {
        dispatch(fetchClientJobs());
        dispatch(fetchClientContracts());
        dispatch(getFeaturedFreelancers());
        return () => {
            dispatch(resetJobs());
            dispatch(resetContracts());
            dispatch(resetAI());
        };
    }, [dispatch]);

    useEffect(() => {
        if (contracts.length > 0) {
            contracts.forEach(c => {
                if (c.status !== 'COMPLETED' && c.status !== 'CANCELLED') {
                    dispatch(getUnreadCount(c.id));
                }
            });
        }
    }, [dispatch, contracts]);

    // Effective recommendations (use fallbacks if raw is empty)
    const effectiveRecommendations = recommendations.length > 0 ? recommendations : FALLBACK_FREELANCERS;

    // Derived State for Talent Discovery
    const rankedFreelancers = effectiveRecommendations.map(f => ({
        ...f,
        successProb: Math.min(99, Math.round(((f.rating || 0) / 5) * 60 + (Math.min(f.completedJobs || 0, 20) / 20) * 40))
    })).sort((a, b) => b.successProb - a.successProb);

    const filteredFreelancers = rankedFreelancers.filter(f =>
        (f.rating || 0) >= minRating && (f.experienceYears || 0) >= minExp
    );

    const activeJobs = jobs.filter(j => j.status === 'OPEN');
    const inProgressJobs = jobs.filter(j => j.status === 'IN_PROGRESS');
    const completedJobs = jobs.filter(j => j.status === 'COMPLETED');
    const activeContractsList = contracts.filter(c => c.status !== 'COMPLETED' && c.status !== 'CANCELLED');

    const isNewClient = !jobsLoading && jobs.length === 0;

    const stats = [
        { label: 'Open Jobs', value: activeJobs.length, icon: <Briefcase size={20} />, gradient: 'bg-emerald-500' },
        { label: 'In Progress', value: inProgressJobs.length, icon: <Clock size={20} />, gradient: 'bg-amber-500' },
        { label: 'Active Contracts', value: activeContractsList.length, icon: <Layout size={20} />, gradient: 'bg-indigo-500' },
        { label: 'Completed', value: completedJobs.length, icon: <CheckCircle size={20} />, gradient: 'bg-blue-500' },
    ];

    const formatDate = (dateStr) => {
        try { return formatDistanceToNow(new Date(dateStr), { addSuffix: true }); }
        catch { return 'recently'; }
    };

    const handleDelete = (id, title) => {
        if (window.confirm(`Permanently delete "${title}"?`)) {
            dispatch(deleteJob(id));
        }
    };

    const handleEditStart = (job) => {
        setEditingJob(job.id);
        setEditForm({ title: job.title, description: job.description, budget: job.budget, category: job.category });
    };

    const handleEditSave = async (id) => {
        const result = await dispatch(updateJob({
            id, jobData: { ...editForm, budget: parseFloat(editForm.budget) }
        }));
        if (!result.error) setEditingJob(null);
    };

    const handleDirectHire = async (e) => {
        e.preventDefault();
        const result = await dispatch(createDirectContract({
            freelancerId: hiringFreelancer.freelancerId,
            jobTitle: hireForm.jobTitle,
            agreedBudget: parseFloat(hireForm.agreedBudget)
        }));
        if (!result.error) {
            setHireSuccess(true);
            setTimeout(() => {
                setHiringFreelancer(null);
                setHireSuccess(false);
                setHireForm({ jobTitle: '', agreedBudget: '' });
            }, 2000);
        }
    };

    return (
        <div className="w-full bg-[#fbfbfb] min-h-screen pb-24 font-sans text-[#222325]">
            {/* Header / Welcome Section */}
            <div className="bg-white border-b border-border/50 pt-10 pb-8 sticky top-0 z-30 shadow-[0_2px_15px_rgba(0,0,0,0.02)]">
                <div className="max-w-[1400px] mx-auto px-6 lg:px-12 flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl lg:text-5xl font-black text-textDark tracking-tight mb-3">
                            Welcome <span className="text-primary">Client</span>
                        </h1>
                        <p className="text-[#62646a] text-lg font-medium max-w-2xl leading-relaxed">
                            Manage your active projects and discover high-end talent.
                        </p>
                    </div>
                    <Link to="/client/post-job" className="bg-primary hover:bg-primaryHover text-white font-bold py-3.5 px-8 rounded-lg transition-all shadow-lg hover:shadow-primary/30 flex items-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0">
                        <Plus size={20} strokeWidth={3} /> Post a Project
                    </Link>
                </div>
            </div>

            <div className="max-w-[1400px] mx-auto px-6 lg:px-12 mt-10">
                {/* Stats Section */}
                {!isNewClient && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                        {stats.map((stat, idx) => (
                            <StatCard key={idx} {...stat} />
                        ))}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Main Feed: Jobs & Recruitment (8 cols) */}
                    <div className="lg:col-span-8 space-y-12">

                        {/* Recruitment Feed: Top Freelancers */}
                        <section className="animate-fade-in">
                            <SectionHeader
                                title="Top Matching Freelancers"
                                subtitle="Ranked by AI for your needs"
                                icon={<Users size={20} />}
                                action={
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => setShowFilters(!showFilters)}
                                            className={`text-xs font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all ${showFilters ? 'bg-primary text-white border-primary shadow-sm' : 'text-[#62646a] border-border/60 hover:border-primary/40'}`}
                                        >
                                            <Search size={14} /> {showFilters ? 'Hide Filters' : 'Filter Talent'}
                                        </button>
                                        <Link to="/freelancers" className="text-xs font-bold text-primary hover:underline">Browse All</Link>
                                    </div>
                                }
                            />

                            {showFilters && (
                                <div className="bg-white border border-border/60 rounded-xl p-5 mb-6 flex flex-wrap gap-8 items-center animate-in fade-in slide-in-from-top-4 duration-300 shadow-sm">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-[#62646a] tracking-widest">Min Rating</label>
                                        <div className="flex gap-2">
                                            {[0, 3.5, 4.0, 4.5].map(r => (
                                                <button
                                                    key={r}
                                                    onClick={() => setMinRating(r)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${minRating === r ? 'bg-yellow-50 border-yellow-400 text-yellow-700' : 'bg-white border-border/60 text-[#62646a]'}`}
                                                >
                                                    {r === 0 ? 'Any' : `${r}★+`}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-[#62646a] tracking-widest">Experience</label>
                                        <div className="flex gap-2">
                                            {[0, 2, 5, 10].map(e => (
                                                <button
                                                    key={e}
                                                    onClick={() => setMinExp(e)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${minExp === e ? 'bg-primary/5 border-primary/40 text-primary' : 'bg-white border-border/60 text-[#62646a]'}`}
                                                >
                                                    {e === 0 ? 'Any' : `${e}y+`}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => { setMinRating(0); setMinExp(0) }}
                                        className="mt-auto mb-1 text-[10px] font-black uppercase text-rose-500 hover:underline tracking-widest"
                                    >
                                        Reset Filters
                                    </button>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                {aiLoading ? (
                                    [1, 2, 3].map(i => <div key={i} className="h-40 bg-white border border-border/80 rounded-xl animate-pulse"></div>)
                                ) : filteredFreelancers.length === 0 ? (
                                    <div className="col-span-3 bg-white p-12 rounded-xl border border-dashed border-border flex flex-col items-center text-center">
                                        <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-4"><Layout size={32} /></div>
                                        <h4 className="font-bold text-textDark">No matches for these filters</h4>
                                        <p className="text-sm text-[#62646a] mt-1">Try lowering your rating or experience requirements to see more talent.</p>
                                        <button onClick={() => { setMinRating(0); setMinExp(0) }} className="mt-4 text-primary font-bold text-xs uppercase underline">Reset Filters</button>
                                    </div>
                                ) : (
                                    filteredFreelancers.slice(0, 6).map((freelancer) => (
                                        <div key={freelancer.freelancerId} className="bg-white p-5 rounded-xl border border-border/80 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                                            <div className="absolute top-0 right-0 px-3 py-1 bg-primary text-white text-[9px] font-black uppercase tracking-widest rounded-bl-xl shadow-sm z-20">
                                                {freelancer.successProb}% Success Rate
                                            </div>
                                            <div className="flex gap-4 relative z-10 pt-2">
                                                <div className="relative">
                                                    <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-primary overflow-hidden border border-border group-hover:scale-105 transition-transform">
                                                        {(freelancer.profilePictureUrl || freelancer.avatar) ? <img src={freelancer.profilePictureUrl || freelancer.avatar} alt={freelancer.name} className="w-full h-full object-cover" /> : <User size={24} />}
                                                    </div>
                                                </div>
                                                <div className="flex-grow">
                                                    <div className="flex justify-between items-start">
                                                        <h3 className="font-bold text-textDark group-hover:text-primary transition-colors text-sm">{freelancer.name}</h3>
                                                        <span className="flex items-center gap-1 text-[10px] font-bold text-yellow-600 bg-yellow-50 px-1.5 py-0.5 rounded">
                                                            <Star size={10} fill="currentColor" /> {freelancer.rating || '0.0'}
                                                        </span>
                                                    </div>
                                                    <p className="text-[10px] text-[#62646a] font-medium mb-2">{freelancer.role || 'Expert Freelancer'}</p>
                                                    <div className="flex flex-wrap gap-1 mb-4">
                                                        {(freelancer.matchedSkills || []).slice(0, 2).map(skill => (
                                                            <span key={skill} className="px-1.5 py-0.5 bg-slate-50 text-slate-600 text-[8px] font-black rounded uppercase tracking-wider">{skill}</span>
                                                        ))}
                                                    </div>
                                                    <div className="flex justify-between items-center pt-3 border-t border-border/40">
                                                        <span className="font-black text-textDark text-xs">${freelancer.hourlyRate}/hr</span>
                                                        <button
                                                            onClick={() => {
                                                                setHiringFreelancer(freelancer);
                                                                setHireForm({ ...hireForm, jobTitle: `Project for ${freelancer.name}` });
                                                            }}
                                                            className="text-white bg-primary hover:bg-primaryHover text-[10px] font-black px-3 py-1.5 rounded uppercase tracking-widest transition-colors flex items-center gap-1"
                                                        >
                                                            Hire <ArrowRight size={10} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>

                        {/* Direct Hire Modal */}
                        {hiringFreelancer && (
                            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
                                <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                                    <div className="p-8 border-b border-border/50 bg-slate-50 relative">
                                        <button onClick={() => setHiringFreelancer(null)} className="absolute top-6 right-6 text-[#62646a] hover:text-textDark transition-colors"><X size={20} /></button>
                                        <div className="flex items-center gap-4">
                                            <div className="w-16 h-16 rounded-xl bg-white border border-border flex items-center justify-center text-primary overflow-hidden shadow-sm">
                                                {hiringFreelancer.avatar ? <img src={hiringFreelancer.avatar} alt={hiringFreelancer.name} className="w-full h-full object-cover" /> : <User size={28} />}
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-textDark tracking-tight">Direct Hire</h3>
                                                <p className="text-xs text-[#62646a] font-bold uppercase tracking-widest mt-0.5">{hiringFreelancer.name}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {hireSuccess ? (
                                        <div className="p-12 text-center animate-in zoom-in duration-500">
                                            <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-200">
                                                <CheckCircle size={40} strokeWidth={3} />
                                            </div>
                                            <h4 className="text-2xl font-black text-textDark mb-2">Offer Sent!</h4>
                                            <p className="text-[#62646a] font-medium">Your direct hire request has been sent successfully.</p>
                                        </div>
                                    ) : (
                                        <form onSubmit={handleDirectHire} className="p-8 space-y-6">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase text-[#62646a] tracking-[0.2em] ml-1">Project Title</label>
                                                <input
                                                    required
                                                    type="text"
                                                    placeholder="e.g. Website Redesign for Q3"
                                                    className="w-full bg-slate-50 border border-border/80 rounded-xl p-4 text-sm font-bold focus:bg-white focus:border-primary transition-all outline-none"
                                                    value={hireForm.jobTitle}
                                                    onChange={e => setHireForm({ ...hireForm, jobTitle: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase text-[#62646a] tracking-[0.2em] ml-1">Proposed Budget ($)</label>
                                                <div className="relative">
                                                    <DollarSign size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b5b6ba]" />
                                                    <input
                                                        required
                                                        type="number"
                                                        placeholder="500"
                                                        className="w-full bg-slate-50 border border-border/80 rounded-xl p-4 pl-10 text-sm font-bold focus:bg-white focus:border-primary transition-all outline-none"
                                                        value={hireForm.agreedBudget}
                                                        onChange={e => setHireForm({ ...hireForm, agreedBudget: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex gap-3 items-start">
                                                <Zap size={18} className="text-primary shrink-0 mt-0.5" />
                                                <p className="text-[10px] text-primary font-bold leading-relaxed uppercase tracking-wide">AI Recommendation: {hiringFreelancer.successProb}% success probability predicted for this talent.</p>
                                            </div>
                                            <button
                                                type="submit"
                                                className="w-full bg-primary hover:bg-primaryHover text-white font-black py-4 rounded-xl shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all uppercase tracking-widest text-xs"
                                            >
                                                Send Direct Offer
                                            </button>
                                        </form>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* active Jobs Feed */}
                        <section className="animate-fade-in-up">
                            <SectionHeader
                                title="Your Active Postings"
                                subtitle="Managing your open project requests"
                                icon={<Briefcase size={20} />}
                            />

                            <div className="space-y-4">
                                {jobsLoading && jobs.length === 0 ? (
                                    [1, 2].map(i => <div key={i} className="h-32 bg-white border border-border/80 rounded-xl animate-pulse"></div>)
                                ) : activeJobs.length === 0 ? (
                                    <div className="bg-white p-12 rounded-xl border border-dashed border-border text-center">
                                        <p className="text-[#62646a] text-sm mb-6">No open jobs at the moment.</p>
                                        <Link to="/client/post-job" className="bg-primary/10 text-primary font-bold px-8 py-3 rounded-lg hover:bg-primary/20 transition-colors">Launch New Project</Link>
                                    </div>
                                ) : (
                                    activeJobs.map(job => (
                                        <div key={job.id} className="bg-white rounded-xl border border-border/80 shadow-sm overflow-hidden group hover:border-primary/30 transition-all">
                                            {editingJob === job.id ? (
                                                <div className="p-6 space-y-4 bg-slate-50/50">
                                                    <input type="text" value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} className="w-full text-xl font-bold bg-white p-3 rounded-lg border border-border" />
                                                    <textarea value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} className="w-full p-3 rounded-lg border border-border min-h-[100px]" />
                                                    <div className="flex gap-4">
                                                        <input type="number" value={editForm.budget} onChange={e => setEditForm({ ...editForm, budget: e.target.value })} className="w-1/3 p-3 rounded-lg border border-border" placeholder="Budget" />
                                                        <button onClick={() => handleEditSave(job.id)} className="flex-grow bg-primary text-white font-bold rounded-lg px-6">Save Changes</button>
                                                        <button onClick={() => setEditingJob(null)} className="px-6 border border-border rounded-lg text-[#62646a]">Cancel</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="p-6">
                                                    <div className="flex justify-between items-start mb-4">
                                                        <div>
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="text-[10px] font-black uppercase tracking-widest text-[#19a463] bg-[#f0f9f4] px-2 py-0.5 rounded">Active</span>
                                                                <span className="text-[10px] font-bold text-[#b5b6ba] tracking-wide">{formatDate(job.createdAt)}</span>
                                                            </div>
                                                            <h3 className="text-lg font-bold text-textDark group-hover:text-primary transition-colors cursor-pointer" onClick={() => navigate(`/client/job/${job.id}/proposals`)}>
                                                                {job.title}
                                                            </h3>
                                                        </div>
                                                        <div className="flex gap-1">
                                                            <button onClick={() => handleEditStart(job)} className="p-2 text-[#b5b6ba] hover:text-primary transition-colors"><Edit size={16} /></button>
                                                            <button onClick={() => handleDelete(job.id, job.title)} className="p-2 text-[#b5b6ba] hover:text-rose-500 transition-colors"><Trash2 size={16} /></button>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center justify-between mt-6 pt-5 border-t border-border/40">
                                                        <div className="flex gap-8">
                                                            <div className="flex flex-col">
                                                                <span className="text-[10px] font-bold text-[#62646a] uppercase">Budget</span>
                                                                <span className="font-black text-textDark text-sm">${job.budget.toLocaleString()}</span>
                                                            </div>
                                                            <div className="flex flex-col">
                                                                <span className="text-[10px] font-bold text-[#62646a] uppercase">Proposals</span>
                                                                <span className="font-black text-textDark text-sm">{job.proposalCount || 0}</span>
                                                            </div>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <button onClick={() => navigate(`/client/job/${job.id}/proposals`)} className="bg-[#222325] hover:bg-black text-white text-[11px] font-bold px-4 py-2 rounded-lg transition-colors">Review Candidates</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>
                    </div>

                    {/* Side Sidebar: Contracts & Activity (4 cols) */}
                    <div className="lg:col-span-4 space-y-10">

                        {/* Active Contracts Summary */}
                        <section className="bg-white rounded-xl border border-border/80 shadow-sm p-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-16 translate-x-16"></div>
                            <h3 className="text-lg font-black text-textDark mb-6 flex items-center gap-2 relative z-10">
                                <ShieldCheck size={20} className="text-primary" /> Active Projects
                            </h3>

                            <div className="space-y-6 relative z-10">
                                {contractsLoading ? (
                                    [1, 2].map(i => <div key={i} className="h-24 bg-slate-50 border border-border rounded-lg animate-pulse"></div>)
                                ) : activeContractsList.length === 0 ? (
                                    <div className="text-center py-6">
                                        <p className="text-xs text-[#62646a]">No live contracts yet.</p>
                                        <button className="text-[10px] font-bold text-primary hover:underline mt-2 tracking-widest uppercase" onClick={() => navigate('/client/post-job')}>Hire your first expert</button>
                                    </div>
                                ) : (
                                    activeContractsList.map(contract => {
                                        const statusProg = {
                                            'ACTIVE': 5,
                                            'STARTED': 33,
                                            'IN_PROGRESS': 66,
                                            'COMPLETED': 100
                                        }[contract.status] || 0;

                                        return (
                                            <div key={contract.id} className="p-5 rounded-xl bg-[#fbfbfb] border border-border/60 hover:border-primary/20 transition-all shadow-sm group">
                                                <div className="flex justify-between items-start mb-3">
                                                    <div>
                                                        <h4 className="text-sm font-black text-textDark group-hover:text-primary transition-colors line-clamp-1">{contract.jobTitle || 'Project Contract'}</h4>
                                                        <p className="text-[10px] text-[#62646a] font-bold flex items-center gap-1 mt-1">
                                                            <User size={10} /> {contract.freelancerName || 'Hired Expert'}
                                                        </p>
                                                    </div>
                                                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded shadow-sm ${contract.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700' :
                                                        contract.status === 'STARTED' ? 'bg-blue-100 text-blue-700' :
                                                            'bg-emerald-100 text-emerald-700'
                                                        }`}>
                                                        {contract.status.replace('_', ' ')}
                                                    </span>
                                                </div>

                                                {/* Latest Freelancer Update */}
                                                {contract.situationUpdates && contract.situationUpdates.length > 0 && (
                                                    <div className="mt-4 p-3 bg-indigo-50/50 rounded-lg border border-indigo-100/50">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <div className="w-1 h-1 rounded-full bg-indigo-600"></div>
                                                            <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">Latest Update</span>
                                                        </div>
                                                        <p className="text-[10px] text-indigo-900 font-medium line-clamp-2 italic leading-relaxed">
                                                            "{contract.situationUpdates[contract.situationUpdates.length - 1].message}"
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="flex items-center justify-between text-[10px] mt-4 pt-3 border-t border-border/40">
                                                    <div className="flex items-center gap-3">
                                                        <span className="flex items-center gap-1 font-bold text-textDark"><DollarSign size={10} className="text-[#19a463]" /> {contract.agreedBudget?.toLocaleString()}</span>
                                                        <button
                                                            onClick={() => setSelectedChatContract(contract)}
                                                            className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md hover:bg-indigo-100 transition-colors border border-indigo-100 flex items-center justify-center relative"
                                                            title="Chat with Freelancer"
                                                        >
                                                            <MessageSquare size={14} fill="currentColor" className="opacity-70" />
                                                            {unreadCounts[contract.id] > 0 && (
                                                                <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[8px] font-black w-4 h-4 flex items-center justify-center rounded-full border border-white shadow-sm ring-1 ring-red-600/10">
                                                                    {unreadCounts[contract.id]}
                                                                </span>
                                                            )}
                                                        </button>
                                                    </div>
                                                    <Link
                                                        to={`/client/contract/${contract.id}`}
                                                        className="text-primary font-bold hover:underline uppercase tracking-tighter"
                                                    >
                                                        Details
                                                    </Link>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            {selectedChatContract && (
                                <ChatBox
                                    contractId={selectedChatContract.id}
                                    otherPartyName={selectedChatContract.freelancerName || 'Freelancer'}
                                    onClose={() => setSelectedChatContract(null)}
                                />
                            )}

                            {activeContractsList.length > 3 && (
                                <button className="w-full mt-6 text-xs font-bold text-[#62646a] hover:text-textDark bg-slate-50 py-2.5 rounded-lg border border-border/80 transition-all">
                                    Manage All {activeContractsList.length} Contracts
                                </button>
                            )}
                        </section>

                        {/* Premium Insights Card */}
                        <div className="bg-gradient-to-br from-[#0a4226] to-[#003912] rounded-xl p-8 text-white shadow-xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16 transition-transform group-hover:scale-110"></div>
                            <div className="relative z-10">
                                <Award size={32} className="text-primary mb-5" />
                                <h4 className="text-xl font-black mb-3 leading-tight tracking-tight">Boost your hiring with WorkBridge Pro</h4>
                                <p className="text-white/70 text-sm mb-6 leading-relaxed">Early access to top-tier talent and advanced AI predictive tools to ensure project success.</p>
                                <Link to="/workbridge-pro" className="inline-flex items-center gap-2 bg-white text-[#003912] font-black px-6 py-3 rounded-lg text-xs tracking-wider uppercase hover:bg-slate-50 transition-all shadow-lg">
                                    Learn More <ArrowRight size={14} strokeWidth={3} />
                                </Link>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white p-6 rounded-xl border border-border/80 shadow-sm">
                            <h3 className="font-bold text-textDark mb-5 flex items-center gap-2 pb-3 border-b border-border/50">
                                <Calendar size={16} className="text-[#62646a]" /> Recent Log
                            </h3>
                            <div className="space-y-5">
                                {jobs.slice(0, 3).map(j => (
                                    <div key={j.id} className="flex gap-3 items-start group">
                                        <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0 group-hover:scale-125 transition-transform"></div>
                                        <div>
                                            <p className="text-[11px] font-bold text-textDark leading-tight line-clamp-2 uppercase tracking-wide">{j.title}</p>
                                            <p className="text-[10px] text-[#b5b6ba] mt-0.5">{formatDate(j.createdAt)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClientDashboard;
