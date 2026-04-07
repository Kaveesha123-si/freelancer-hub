import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchMyProposals, withdrawProposal, deleteProposal, reset as resetProposals } from '../../features/proposals/proposalSlice';
import { fetchFreelancerContracts, updateContractStatus, reset as resetContracts } from '../../features/contracts/contractSlice';
import { fetchPublicJobs, reset as resetJobs } from '../../features/jobs/jobSlice';
import { getUnreadCount } from '../../features/messages/messageSlice';
import { Briefcase, FileText, CheckCircle, Clock, DollarSign, TrendingUp, ArrowRight, Play, Loader, Award, Search, Zap, ExternalLink, Trash2, Edit2, Star, User as UserIcon, Sparkles, Info, Filter } from 'lucide-react';
import { toast } from 'react-toastify';
import { formatDistanceToNow } from 'date-fns';
import ChatBox from '../../components/chat/ChatBox';
import { MessageSquare } from 'lucide-react';

const FreelancerDashboard = () => {
    const { user } = useSelector((state) => state.auth);
    const { proposals, isLoading: proposalsLoading } = useSelector((state) => state.proposals);
    const { contracts, isLoading: contractsLoading } = useSelector((state) => state.contracts);
    const { jobs, isLoading: jobsLoading } = useSelector((state) => state.jobs);
    const { unreadCounts } = useSelector((state) => state.messages);
    const dispatch = useDispatch();
    const [selectedChatContract, setSelectedChatContract] = useState(null);

    useEffect(() => {
        dispatch(fetchMyProposals());
        dispatch(fetchFreelancerContracts());
        dispatch(fetchPublicJobs());
        return () => {
            dispatch(resetProposals());
            dispatch(resetContracts());
            dispatch(resetJobs());
        };
    }, [dispatch]);

    useEffect(() => {
        if (contracts.length > 0) {
            contracts.forEach(c => {
                if (['ACTIVE', 'STARTED', 'IN_PROGRESS'].includes(c.status)) {
                    dispatch(getUnreadCount(c.id));
                }
            });
        }
    }, [dispatch, contracts]);

    const isNewUser = proposals.length === 0 && contracts.length === 0;

    const pendingProposals = proposals.filter(p => p.status === 'PENDING');
    const acceptedProposals = proposals.filter(p => p.status === 'ACCEPTED');
    const rejectedProposals = proposals.filter(p => p.status === 'REJECTED');
    const activeContracts = contracts.filter(c => ['ACTIVE', 'STARTED', 'IN_PROGRESS'].includes(c.status));
    const completedContracts = contracts.filter(c => c.status === 'COMPLETED');

    const totalEarnings = completedContracts.reduce((sum, c) => sum + (c.agreedBudget || 0), 0);

    const stats = [
        { label: 'Active Contracts', value: activeContracts.length.toString(), icon: <Briefcase size={24} className="text-textDark" /> },
        { label: 'Pending Proposals', value: pendingProposals.length.toString(), icon: <Clock size={24} className="text-textDark" /> },
        { label: 'Completed', value: completedContracts.length.toString(), icon: <CheckCircle size={24} className="text-textDark" /> },
        { label: 'Total Earned', value: `$${totalEarnings}`, icon: <DollarSign size={24} className="text-textDark" /> },
    ];


    const handleStatusUpdate = async (contractId, newStatus) => {
        const statusLabel = newStatus === 'COMPLETED' ? 'mark as completed' : 'update the status';
        if (window.confirm(`Are you sure you want to ${statusLabel}?`)) {
            const result = await dispatch(updateContractStatus({ id: contractId, status: newStatus }));
            if (!result.error) {
                toast.success(`Project status updated to ${newStatus.replace('_', ' ')}!`);
            } else {
                toast.error('Failed to update status');
            }
        }
    };

    const getContractStatusBadge = (status) => {
        switch (status) {
            case 'ACTIVE': return <span className="px-3 py-1 bg-[#f5f5f5] text-[#7a7d85] text-xs font-bold rounded-full">Not Started</span>;
            case 'STARTED': return <span className="px-3 py-1 bg-[#e8f4fd] text-[#3b82f6] text-xs font-bold rounded-full">Started</span>;
            case 'IN_PROGRESS': return <span className="px-3 py-1 bg-[#fff6e8] text-[#f59e0b] text-xs font-bold rounded-full">In Progress</span>;
            case 'COMPLETED': return <span className="px-3 py-1 bg-[#eaf6f0] text-[#19a463] text-xs font-bold rounded-full">Completed</span>;
            case 'CANCELLED': return <span className="px-3 py-1 bg-red-50 text-[#e74c3c] text-xs font-bold rounded-full">Cancelled</span>;
            default: return <span className="px-3 py-1 bg-[#f5f5f5] text-[#7a7d85] text-xs font-bold rounded-full">{status}</span>;
        }
    };

    const getProposalStatusBadge = (status) => {
        switch (status) {
            case 'PENDING': return <span className="px-3 py-1 bg-[#fff6e8] text-[#ffb33e] text-xs font-bold rounded-full">Pending</span>;
            case 'ACCEPTED': return <span className="px-3 py-1 bg-[#eaf6f0] text-[#19a463] text-xs font-bold rounded-full">Accepted</span>;
            case 'REJECTED': return <span className="px-3 py-1 bg-red-50 text-[#e74c3c] text-xs font-bold rounded-full">Rejected</span>;
            case 'WITHDRAWN': return <span className="px-3 py-1 bg-gray-100 text-gray-500 text-xs font-bold rounded-full">Withdrawn</span>;
            default: return <span className="px-3 py-1 bg-[#f5f5f5] text-[#7a7d85] text-xs font-bold rounded-full">{status}</span>;
        }
    };

    const handleWithdraw = (id) => {
        if (window.confirm('Are you sure you want to withdraw this proposal? This action cannot be undone.')) {
            dispatch(withdrawProposal(id));
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to permanently delete this proposal record?')) {
            try {
                await dispatch(deleteProposal(id)).unwrap();
            } catch (err) {
                alert(`Delete failed: ${err}. Please ensure your backend is restarted and running the latest code.`);
            }
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Recently';
        try {
            return formatDistanceToNow(new Date(dateString), { addSuffix: true });
        } catch (e) {
            return 'Recently';
        }
    };

    const isLoading = proposalsLoading || contractsLoading;

    return (
        <div className="w-full bg-[#fbfbfb] min-h-screen pb-24 font-sans text-[#222325]">
            {/* Header / Welcome Section */}
            <div className="bg-white border-b border-border/50 pt-10 pb-8 sticky top-0 z-30 shadow-[0_2px_15px_rgba(0,0,0,0.02)]">
                <div className="max-w-[1400px] mx-auto px-6 lg:px-12 flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl lg:text-5xl font-black text-textDark tracking-tight mb-3">
                            Welcome <span className="text-primary">Freelancer</span>
                        </h1>
                        <p className="text-[#62646a] text-lg font-medium max-w-2xl leading-relaxed">
                            Manage your active projects and discover premium opportunities.
                        </p>
                    </div>
                    <Link to="/jobs" className="bg-primary hover:bg-primaryHover text-white font-bold py-3.5 px-8 rounded-lg transition-all shadow-lg hover:shadow-primary/30 flex items-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0">
                        <Search size={20} strokeWidth={3} /> Browse Jobs
                    </Link>
                </div>
            </div>

            <div className="max-w-[1400px] mx-auto px-6 lg:px-12 mt-10">

                {/* Profile Performance Summary */}
                <div className="bg-white rounded-3xl border border-border/60 shadow-sm p-8 mb-10 flex flex-col md:flex-row items-center gap-8 animate-in fade-in slide-in-from-top-4 duration-700">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-2xl bg-primary/5 flex items-center justify-center text-primary border border-primary/10 shadow-inner overflow-hidden">
                            {user.profilePictureUrl ? (
                                <img src={user.profilePictureUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <UserIcon size={40} />
                            )}
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-1.5 rounded-lg shadow-lg border-2 border-white">
                            <Award size={16} />
                        </div>
                    </div>

                    <div className="flex-grow text-center md:text-left">
                        <h2 className="text-2xl font-black text-textDark mb-1">{user.firstName} {user.lastName}</h2>
                        <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                            <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-full border border-indigo-100">
                                Verified Expert
                            </span>
                            <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
                                <Star size={14} fill="currentColor" /> {(user.averageRating || 0).toFixed(1)}
                            </div>
                        </div>
                        <div className="flex flex-wrap justify-center md:justify-start gap-2">
                            {(user.skills || []).map((s, i) => (
                                <span key={i} className="px-3 py-1 bg-slate-50 text-slate-500 text-[10px] font-black uppercase rounded-lg border border-border/40">
                                    {s}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-4 md:border-l md:border-border/40 md:pl-8">
                        <div className="text-center px-4">
                            <div className="flex items-center justify-center gap-1.5 text-primary mb-1">
                                <Sparkles size={16} className="text-[#3b82f6] animate-pulse" />
                                <span className="text-2xl font-black italic">
                                    {Math.min(99, Math.round(
                                        (user.averageRating || 0) * 8 +
                                        Math.min(30, (completedContracts.length || 0) * 5) +
                                        Math.min(20, (user.skills?.length || 0) * 4) + 10
                                    ))}%
                                </span>
                            </div>
                            <div className="text-[10px] font-black text-[#b5b6ba] uppercase tracking-widest">Success Rate</div>
                            <div className="mt-2 text-[9px] text-primary font-bold flex items-center justify-center gap-1">
                                <Info size={10} /> AI Optimized
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search & Filter Bar */}
                <div className="bg-white p-3 rounded-2xl border border-border/60 shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center animate-in fade-in duration-500 delay-150">
                    <div className="relative flex-grow w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#95979d]" size={18} />
                        <input
                            type="text"
                            placeholder="Search fresh opportunities (e.g. React, UX Design)..."
                            className="w-full pl-12 pr-4 py-3 bg-[#f8f9fa] border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                        />
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                        <button className="flex items-center justify-center gap-2 px-6 py-3 bg-[#f8f9fa] text-textDark font-bold rounded-xl text-sm hover:bg-[#f0f1f2] transition-colors flex-grow md:flex-grow-0 whitespace-nowrap">
                            <Filter size={18} /> Filter
                        </button>
                        <button className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-xl text-sm hover:bg-primaryHover transition-all shadow-md shadow-primary/20 flex-grow md:flex-grow-0 whitespace-nowrap">
                            Apply AI Sort
                        </button>
                    </div>
                </div>

                {/* Stats Grid - Hidden for new users */}
                {!isNewUser && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 animate-fade-in">
                        {stats.map((stat, idx) => (
                            <div key={idx} className="bg-white p-6 flex items-center rounded-[4px] border border-border shadow-sm gap-5">
                                <div className="bg-[#f5f5f5] p-4 rounded-full">{stat.icon}</div>
                                <div>
                                    <p className="text-[#62646a] text-sm font-semibold">{stat.label}</p>
                                    <h3 className="text-3xl font-bold text-[#003912] tracking-tight mt-1">{stat.value}</h3>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {isLoading && (
                    <div className="bg-white p-12 rounded-[4px] border border-border shadow-sm text-center mb-8">
                        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-[#62646a]">Loading your data...</p>
                    </div>
                )}

                {isNewUser && !isLoading ? (
                    /* New User View: Focus strictly on Jobs */
                    <div className="space-y-10 animate-fade-in">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-6">
                                <div className="flex items-center justify-between border-b border-border pb-4">
                                    <h2 className="text-2xl font-bold text-textDark tracking-tight">Latest Opportunities</h2>
                                    <Link to="/jobs" className="text-primary font-bold text-sm hover:underline flex items-center gap-1">
                                        View all <ArrowRight size={14} />
                                    </Link>
                                </div>

                                {jobs.length === 0 && !jobsLoading ? (
                                    <div className="bg-white p-12 rounded-[4px] border border-border shadow-sm text-center">
                                        <Search size={48} className="text-[#c5c6c9] mx-auto mb-4" />
                                        <h3 className="text-xl font-bold text-textDark mb-2">No jobs found right now</h3>
                                        <p className="text-[#62646a] mb-6">Check back soon or try searching for different categories.</p>
                                    </div>
                                ) : (
                                    <div className="grid gap-4">
                                        {[...jobs]
                                            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                                            .map((job) => {
                                                const hasApplied = proposals.find(p => p.jobId === job.id);
                                                return (
                                                    <div key={job.id} className="bg-white p-6 rounded-[4px] border border-border shadow-sm hover:border-primary transition-all group">
                                                        <div className="flex justify-between items-start mb-3">
                                                            <h3 className="text-lg font-bold text-textDark group-hover:text-primary transition-colors">{job.title}</h3>
                                                            <div className="flex flex-col items-end">
                                                                <span className="text-primary font-bold">${job.budget}</span>
                                                                {hasApplied && <span className="text-[10px] text-[#19a463] font-bold uppercase tracking-wider mt-1 flex items-center gap-1"><CheckCircle size={10} /> Applied</span>}
                                                            </div>
                                                        </div>
                                                        <p className="text-[#62646a] text-sm line-clamp-2 mb-4">{job.description}</p>
                                                        <div className="flex flex-wrap gap-2 mb-4">
                                                            {(job.requiredSkills || job.skills || []).slice(0, 3).map(skill => (
                                                                <span key={skill} className="bg-[#f5f5f5] text-[#62646a] text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">{skill}</span>
                                                            ))}
                                                        </div>
                                                        <div className="flex justify-end items-center">
                                                            <Link
                                                                to={`/freelancer/job/${job.id}/apply`}
                                                                className={`font-bold py-2 px-4 rounded transition-colors text-xs flex items-center gap-2 ${hasApplied ? 'bg-primary/10 text-primary hover:bg-primary/20' : 'bg-[#f5f5f5] hover:bg-[#e4e5e7] text-textDark'}`}
                                                            >
                                                                {hasApplied ? <><FileText size={14} /> View My Proposal</> : <><Search size={14} /> Send Proposal <ArrowRight size={14} /></>}
                                                            </Link>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                    </div>
                                )}
                            </div>

                            <div className="space-y-6">
                                <div className="bg-white p-8 rounded-[4px] border border-border shadow-sm">
                                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6">
                                        <Zap size={24} />
                                    </div>
                                    <h3 className="text-xl font-bold text-textDark mb-3">Quick Guide</h3>
                                    <div className="space-y-4 mt-6">
                                        <div className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold shrink-0">1</div>
                                            <div>
                                                <p className="font-bold text-textDark text-sm">Find Work</p>
                                                <p className="text-[#62646a] text-xs mt-1">Browse jobs that match your skills.</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-[#f5f5f5] text-[#95979d] flex items-center justify-center text-sm font-bold shrink-0">2</div>
                                            <div>
                                                <p className="font-bold text-textDark text-sm">Send Proposal</p>
                                                <p className="text-[#62646a] text-xs mt-1">Tell clients why you're a good fit.</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-[#f5f5f5] text-[#95979d] flex items-center justify-center text-sm font-bold shrink-0">3</div>
                                            <div>
                                                <p className="font-bold text-textDark text-sm">Start Earning</p>
                                                <p className="text-[#62646a] text-xs mt-1">Get hired and complete your first goal.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Existing User View: Full Dashboard (Only show relevant sections) */
                    <div className="space-y-12 animate-fade-in">

                        {/* Always show some jobs for active users too */}
                        <div>
                            <h2 className="text-2xl font-bold text-textDark tracking-tight mb-6 border-b border-border pb-4">
                                New Job Opportunities
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[...jobs]
                                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                                    .slice(0, 12).map((job) => {
                                        const hasApplied = proposals.find(p => p.jobId === job.id);
                                        return (
                                            <div key={job.id} className="bg-white p-6 rounded-[4px] border border-border shadow-sm hover:border-primary transition-all group">
                                                <div className="flex justify-between items-start mb-3">
                                                    <h3 className="text-base font-bold text-textDark group-hover:text-primary transition-colors line-clamp-1">{job.title}</h3>
                                                    <div className="flex flex-col items-end">
                                                        <span className="text-primary font-bold text-sm">${job.budget}</span>
                                                        {hasApplied && <span className="text-[9px] text-[#19a463] font-bold uppercase tracking-wider flex items-center gap-1"><CheckCircle size={9} /> Applied</span>}
                                                    </div>
                                                </div>
                                                <p className="text-[#62646a] text-sm line-clamp-2 mb-4 h-10">{job.description}</p>
                                                <div className="flex flex-wrap gap-1 mb-4 h-6 overflow-hidden">
                                                    {(job.requiredSkills || job.skills || []).slice(0, 3).map(s => (
                                                        <span key={s} className="bg-slate-50 text-slate-500 text-[9px] font-black uppercase px-2 py-0.5 rounded border border-border/40">{s}</span>
                                                    ))}
                                                </div>
                                                <Link
                                                    to={`/freelancer/job/${job.id}/apply`}
                                                    className={`font-bold text-xs hover:underline flex items-center gap-1 ${hasApplied ? 'text-primary' : 'text-[#62646a]'}`}
                                                >
                                                    {hasApplied ? <><FileText size={12} /> View My Proposal</> : <><Search size={12} /> Send Proposal <ArrowRight size={12} /></>}
                                                </Link>
                                            </div>
                                        );
                                    })}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Left Column: Active Contracts */}
                            <div className="lg:col-span-2 space-y-10">
                                {/* Recent Proposals */}
                                {proposals.length > 0 && (
                                    <div>
                                        <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
                                            <h2 className="text-2xl font-bold text-textDark tracking-tight">
                                                My Recent Proposals
                                            </h2>
                                            <Link to="/freelancer/proposals" className="text-primary font-bold text-sm hover:underline flex items-center gap-1">
                                                View all <ArrowRight size={14} />
                                            </Link>
                                        </div>
                                        <div className="space-y-4">
                                            {proposals.slice(0, 3).map((proposal) => (
                                                <div key={proposal.id} className="bg-white p-6 rounded-[4px] border border-border shadow-sm hover:border-primary transition-all group flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                    <div className="flex-1">
                                                        <h3 className="font-bold text-textDark group-hover:text-primary transition-colors">
                                                            {proposal.jobTitle || `Project #${proposal.jobId.substring(0, 8)}`}
                                                        </h3>
                                                        <div className="flex items-center gap-4 mt-2">
                                                            <span className="text-[11px] text-[#95979d] flex items-center gap-1.5">
                                                                <Clock size={12} /> {formatDate(proposal.submittedAt || proposal.createdAt)}
                                                            </span>
                                                            <span className="text-[11px] font-bold text-textDark">
                                                                Bid: ${proposal.bidAmount}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-6">
                                                        {getProposalStatusBadge(proposal.status)}
                                                        <Link
                                                            to={`/freelancer/proposal/${proposal.id}`}
                                                            className="text-xs font-bold text-primary hover:bg-primary/5 px-3 py-2 rounded transition-colors flex items-center gap-1"
                                                        >
                                                            <ExternalLink size={12} /> View
                                                        </Link>
                                                        {['PENDING', 'WITHDRAWN', 'REJECTED'].includes(proposal.status) && (
                                                            <button
                                                                onClick={() => handleDelete(proposal.id)}
                                                                className="text-xs font-bold text-gray-400 hover:text-rose-600 hover:bg-rose-50 px-2 py-2 rounded transition-colors"
                                                                title="Delete record"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Active Contracts - Only show if exist */}
                                {activeContracts.length > 0 && (
                                    <div>
                                        <h2 className="text-2xl font-bold text-textDark tracking-tight mb-4 border-b border-border pb-4">
                                            Active Contracts ({activeContracts.length})
                                        </h2>
                                        {activeContracts.map((contract) => (
                                            <div key={contract.id} className="bg-white p-6 md:p-8 rounded-[4px] border border-border shadow-[0_1px_4px_rgba(0,0,0,0.05)] mb-4">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <h3 className="text-lg font-bold text-textDark">{contract.jobTitle || `Contract #${contract.id.substring(0, 8)}`}</h3>
                                                        <p className="text-[#62646a] text-sm mt-1">Started {formatDate(contract.startDate || contract.createdAt)}</p>
                                                    </div>
                                                    {getContractStatusBadge(contract.status)}
                                                </div>

                                                {/* Latest Update Reminder */}
                                                {contract.situationUpdates && contract.situationUpdates.length > 0 ? (
                                                    <div className="mb-5 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                                                        <p className="text-[10px] font-black text-emerald-700 uppercase tracking-widest mb-1">Your Latest Update</p>
                                                        <p className="text-xs text-emerald-800 italic line-clamp-1">"{contract.situationUpdates[contract.situationUpdates.length - 1].message}"</p>
                                                    </div>
                                                ) : (
                                                    <div className="mb-5 p-3 bg-amber-50 rounded-lg border border-amber-100 flex items-center gap-2">
                                                        <Zap size={14} className="text-amber-500" />
                                                        <p className="text-xs text-amber-700 font-bold">No updates sent to client yet.</p>
                                                    </div>
                                                )}

                                                <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/40">
                                                    <div className="flex flex-col">
                                                        <span className="text-[#62646a] text-[10px] uppercase font-black tracking-widest">Budget</span>
                                                        <span className="text-textDark font-black text-sm">${contract.agreedBudget}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <button
                                                            onClick={() => setSelectedChatContract(contract)}
                                                            className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors border border-indigo-100 flex items-center justify-center shadow-sm relative"
                                                            title="Chat with Client"
                                                        >
                                                            <MessageSquare size={18} fill="currentColor" className="opacity-70" />
                                                            {unreadCounts[contract.id] > 0 && (
                                                                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm ring-2 ring-red-600/10">
                                                                    {unreadCounts[contract.id]}
                                                                </span>
                                                            )}
                                                        </button>
                                                        <Link
                                                            to={`/freelancer/contract/${contract.id}`}
                                                            className="bg-primary hover:bg-primaryHover text-white font-black px-6 py-2 rounded-lg transition-all text-xs tracking-widest uppercase shadow-md shadow-primary/20"
                                                        >
                                                            Manage Project
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {selectedChatContract && (
                                    <ChatBox
                                        contractId={selectedChatContract.id}
                                        otherPartyName="Client"
                                        onClose={() => setSelectedChatContract(null)}
                                    />
                                )}

                                {/* Completed Contracts */}
                                {completedContracts.length > 0 && (
                                    <div>
                                        <h2 className="text-2xl font-bold text-textDark tracking-tight mb-4 border-b border-border pb-4">
                                            Completed ({completedContracts.length})
                                        </h2>
                                        {completedContracts.map((contract) => (
                                            <div key={contract.id} className="bg-white p-5 rounded-[4px] border border-border shadow-[0_1px_4px_rgba(0,0,0,0.05)] mb-3">
                                                <div className="flex justify-between items-center">
                                                    <div>
                                                        <p className="font-bold text-textDark">Contract #{contract.id.substring(0, 8)}</p>
                                                        <p className="text-[#95979d] text-xs mt-1">Completed {formatDate(contract.endDate || contract.createdAt)}</p>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className="font-bold text-[#19a463]">${contract.agreedBudget}</span>
                                                        <Link
                                                            to={`/reviews/user/${contract.clientId}`}
                                                            className="bg-primary/10 text-primary px-3 py-1 rounded font-bold text-xs hover:bg-primary/20 transition-colors"
                                                        >
                                                            View Client Reviews
                                                        </Link>
                                                        {getContractStatusBadge(contract.status)}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Right Column: Quick Stats */}
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-textDark tracking-tight mb-2 border-b border-border pb-4">Quick Stats</h2>

                                <div className="bg-white p-6 rounded-[4px] border border-border shadow-sm">
                                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#e4e5e7]">
                                        <h3 className="font-bold text-textDark">Proposal Stats</h3>
                                        <Link to="/freelancer/proposals" className="text-primary text-xs font-bold hover:underline">View All</Link>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <span className="text-[#62646a] text-sm">Total Submitted</span>
                                            <span className="font-bold text-textDark">{proposals.length}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-[#62646a] text-sm">Pending</span>
                                            <span className="font-bold text-[#ffb33e]">{pendingProposals.length}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-[#62646a] text-sm">Accepted</span>
                                            <span className="font-bold text-[#19a463]">{acceptedProposals.length}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-[#62646a] text-sm">Rejected</span>
                                            <span className="font-bold text-[#e74c3c]">{rejectedProposals.length}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white p-6 border-l-4 border-l-primary shadow-sm rounded-r-[4px] border-y border-r border-[#e4e5e7]">
                                    <div className="flex items-start gap-4">
                                        <div className="bg-[#eaf6f0] p-2 rounded-full text-primary mt-1 shrink-0">
                                            <TrendingUp size={18} />
                                        </div>
                                        <div>
                                            <h4 className="text-textDark font-bold">Performance Tip</h4>
                                            <p className="text-[#62646a] text-sm mt-2 leading-relaxed">
                                                Respond to job postings within 24 hours to increase your acceptance rate by up to 30%.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FreelancerDashboard;
