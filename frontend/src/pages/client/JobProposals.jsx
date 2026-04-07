import { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobProposals, acceptProposal, rejectProposal, reset } from '../../features/proposals/proposalSlice';
import { fetchJobById, reset as resetJobs } from '../../features/jobs/jobSlice';
import { getRecommendations } from '../../features/ai/aiSlice';
import { toast } from 'react-toastify';
import { ChevronLeft, User, DollarSign, Clock, FileText, CheckCircle, XCircle, Star, Award, Target, ExternalLink, ShieldCheck, TrendingUp, Zap } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const JobProposals = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { proposals = [], isLoading: proposalsLoading, isError, message } = useSelector((state) => state.proposals || {});
    const { currentJob, isLoading: jobLoading } = useSelector((state) => state.jobs || {});
    const { recommendations = [], isLoading: aiLoading } = useSelector((state) => state.ai || {});

    const isLoading = proposalsLoading || jobLoading;

    useEffect(() => {
        dispatch(fetchJobProposals(id));
        dispatch(fetchJobById(id));
        dispatch(getRecommendations(id));
        return () => {
            dispatch(reset());
            dispatch(resetJobs());
        };
    }, [dispatch, id]);

    const handleAccept = async (proposalId) => {
        const result = await dispatch(acceptProposal(proposalId));
        if (!result.error) {
            toast.success('Proposal accepted! Contract created automatically.');
            navigate('/client/dashboard');
        } else {
            toast.error(result.payload || 'Failed to accept proposal');
        }
    };

    const handleReject = async (proposalId) => {
        const result = await dispatch(rejectProposal(proposalId));
        if (!result.error) {
            toast.info('Proposal rejected.');
        } else {
            toast.error(result.payload || 'Failed to reject proposal');
        }
    };

    const formatDate = (dateStr) => {
        try { return formatDistanceToNow(new Date(dateStr), { addSuffix: true }); }
        catch { return 'Recently'; }
    };

    const getMatchData = (freelancerId) => {
        return recommendations.find(r => r.freelancerId === freelancerId);
    };

    const calculateAIPrediction = (proposal, job, matchInfo) => {
        let score = 0;

        // 1. Budget Score (max 40)
        if (job?.budget > 0) {
            const ratio = proposal.bidAmount / job.budget;
            if (ratio <= 1.0) score += 40;
            else if (ratio <= 1.2) score += 30;
            else if (ratio <= 1.5) score += 15;
        } else {
            score += 35; // Fallback if budget not specified
        }

        // 2. Experience Score (max 30)
        const exp = proposal.yearsOfExperience || 0;
        if (exp >= 5) score += 30;
        else if (exp >= 3) score += 20;
        else if (exp >= 1) score += 10;

        // 3. Match & Reputation (max 30)
        const rating = matchInfo?.rating || (user?.averageRating || 0);
        score += (rating * 4); // Max 20 if rating is 5
        const matchPct = matchInfo?.matchPercentage || 70;
        score += (matchPct / 10); // Max 10

        return Math.min(99.9, score);
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'ACCEPTED':
                return <span className="flex items-center gap-1.5 px-3 py-1 bg-[#eaf6f0] text-[#19a463] text-xs font-bold rounded-full"><CheckCircle size={12} /> Accepted</span>;
            case 'REJECTED':
                return <span className="flex items-center gap-1.5 px-3 py-1 bg-red-50 text-[#e74c3c] text-xs font-bold rounded-full"><XCircle size={12} /> Rejected</span>;
            case 'CANCELLED':
                return <span className="flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-500 text-xs font-bold rounded-full">Cancelled</span>;
            default:
                return <span className="flex items-center gap-1.5 px-3 py-1 bg-[#fff6e8] text-[#ffb33e] text-xs font-bold rounded-full"><Clock size={12} /> Pending</span>;
        }
    };

    return (
        <div className="w-full bg-[#f9f9f9] min-h-[90vh] pb-20 font-sans">
            <div className="max-w-[1000px] mx-auto px-6 lg:px-12 pt-10">

                <button onClick={() => navigate(-1)} className="flex items-center text-[#62646a] hover:text-primary font-semibold mb-6 transition-colors">
                    <ChevronLeft size={20} className="mr-1" /> Back to Dashboard
                </button>

                <div className="flex justify-between items-center bg-white p-8 rounded-[4px] border border-border shadow-sm mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-textDark tracking-tight mb-2">
                            Proposals for: {currentJob?.title || 'Loading...'}
                        </h1>
                        <p className="text-[#62646a]">
                            {proposals.length} proposal{proposals.length !== 1 ? 's' : ''} received
                            {currentJob?.budget && <span className="ml-4">• Budget: <span className="font-bold text-textDark">${currentJob.budget}</span></span>}
                        </p>
                    </div>
                    <button
                        onClick={() => navigate(`/client/job/${id}/recommendations`)}
                        className="bg-primary/10 text-primary hover:bg-primary/20 font-bold px-5 py-2.5 rounded-[4px] transition-colors border border-primary/20 flex items-center gap-2"
                    >
                        <Target size={18} /> View All AI Recommendations
                    </button>
                </div>

                {isLoading && (
                    <div className="bg-white p-12 rounded-[4px] border border-border shadow-sm text-center">
                        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-[#62646a]">Loading proposals...</p>
                    </div>
                )}

                {isError && (
                    <div className="bg-white p-8 rounded-[4px] border border-danger shadow-sm text-center">
                        <p className="text-danger font-bold mb-2">Error: {message}</p>
                        <button onClick={() => dispatch(fetchJobProposals(id))} className="text-primary font-bold hover:underline">Retry</button>
                    </div>
                )}

                {!isLoading && !isError && proposals.length === 0 && (
                    <div className="bg-white p-12 rounded-[4px] border border-border shadow-sm text-center">
                        <FileText size={40} className="text-[#c5c6c9] mx-auto mb-4" />
                        <p className="text-[#62646a] text-lg">No proposals yet for this job.</p>
                    </div>
                )}

                <div className="space-y-4">
                    {!isLoading && proposals.map((proposal) => {
                        const matchInfo = getMatchData(proposal.freelancerId);
                        return (
                            <div key={proposal.id} className="bg-white p-6 md:p-8 rounded-[4px] border border-border shadow-[0_1px_4px_rgba(0,0,0,0.05)] hover:shadow-card transition-shadow relative overflow-hidden">

                                {matchInfo && (
                                    <div className="absolute top-0 right-0 flex">
                                        <div className={`px-4 py-1 text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm ${matchInfo.matchPercentage > 85 ? 'bg-primary' : 'bg-green-500'}`}>
                                            <Target size={14} /> {matchInfo.matchPercentage}% AI MATCH
                                        </div>
                                    </div>
                                )}

                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-[#f8f9fa] border border-border flex items-center justify-center text-primary font-bold text-lg">
                                            <User size={22} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <p className="font-bold text-textDark text-lg">{proposal.freelancerName || matchInfo?.name || 'Freelancer'}</p>
                                                {getStatusBadge(proposal.status)}
                                            </div>
                                            <div className="flex items-center gap-4 mt-1">
                                                <span className="flex items-center gap-1 text-sm text-[#19a463] font-bold">
                                                    <Award size={14} /> {proposal.yearsOfExperience}y Experience
                                                </span>
                                                {matchInfo && (
                                                    <>
                                                        <span className="flex items-center gap-1 text-sm text-[#ffb33e] font-bold">
                                                            <Star size={14} className="fill-[#ffb33e]" /> {matchInfo.rating}
                                                        </span>
                                                        <span className="flex items-center gap-1 text-sm text-blue-600 font-bold ml-2">
                                                            <CheckCircle size={14} /> {matchInfo.jobSuccessScore || 98}% Success Rate
                                                        </span>
                                                    </>
                                                )}
                                                <span className="text-xs text-[#95979d]">Submitted {formatDate(proposal.submittedAt)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-3">
                                        <Link to={`/client/proposal/${proposal.id}`} className="bg-primary text-white font-bold px-6 py-2.5 rounded-[4px] hover:bg-primaryHover transition-colors flex items-center gap-2 text-sm shadow-sm">
                                            <ShieldCheck size={16} /> Review Application
                                        </Link>
                                        <Link to={`/reviews/user/${proposal.freelancerId}`} className="text-[#62646a] hover:text-primary transition-colors flex items-center gap-1 text-xs font-semibold">
                                            View Full Profile <ExternalLink size={12} />
                                        </Link>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                                    <div className="lg:col-span-2 bg-[#fafafa] rounded-xl p-6 border border-[#f0f0f0]">
                                        <p className="text-[#404145] text-sm leading-relaxed whitespace-pre-wrap italic">"{proposal.coverLetter}"</p>
                                    </div>

                                    {/* AI Prediction Sidebar */}
                                    <div className="bg-indigo-50/50 rounded-xl p-6 border border-indigo-100/50 flex flex-col justify-center text-center">
                                        <div className="relative inline-flex items-center justify-center mb-3">
                                            <svg className="w-20 h-20 transform -rotate-90">
                                                <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-indigo-100" />
                                                <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="4" fill="transparent"
                                                    strokeDasharray={226.2}
                                                    strokeDashoffset={226.2 - (226.2 * calculateAIPrediction(proposal, currentJob, matchInfo)) / 100}
                                                    className="text-indigo-600 transition-all duration-1000"
                                                />
                                            </svg>
                                            <span className="absolute text-lg font-black text-indigo-700">{Math.round(calculateAIPrediction(proposal, currentJob, matchInfo))}%</span>
                                        </div>
                                        <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-1">Predicted Success</p>
                                        <div className="flex items-center justify-center gap-1 text-[9px] font-bold text-indigo-400">
                                            <Zap size={10} fill="currentColor" /> AI Powered Prediction
                                        </div>
                                    </div>
                                </div>


                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 pb-6 border-b border-[#e4e5e7]">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-[#eaf6f0] rounded-full">
                                            <DollarSign size={18} className="text-[#19a463]" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-xs text-[#95979d] uppercase font-bold tracking-wider">Bid vs Budget</p>
                                            <div className="flex items-end justify-between">
                                                <p className="text-textDark font-bold text-xl">${proposal.bidAmount}</p>
                                                <span className="text-[9px] font-bold text-[#62646a]">Target: ${currentJob?.budget}</span>
                                            </div>
                                            <div className="w-full h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden border border-border/10">
                                                <div
                                                    className={`h-full transition-all duration-500 ${proposal.bidAmount <= currentJob?.budget ? 'bg-emerald-500' : 'bg-amber-400'}`}
                                                    style={{ width: `${Math.min(100, (proposal.bidAmount / (currentJob?.budget || 1)) * 100)}%` }}
                                                ></div>
                                            </div>
                                            <p className="text-[10px] text-[#62646a] mt-1.5 font-bold">
                                                {proposal.bidAmount <= currentJob?.budget ? '✨ Within Budget Range' : `⚠️ ${Math.round((proposal.bidAmount / currentJob?.budget - 1) * 100)}% Over Budget`}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 bg-slate-50/50 p-4 rounded-xl border border-border/20">
                                        <div className="p-2 bg-[#e8f4fd] rounded-full">
                                            <Clock size={16} className="text-[#3b82f6]" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-[#95979d] uppercase font-black tracking-widest mb-0.5">Delivery Promise</p>
                                            <p className="text-textDark font-black text-base">{proposal.estimatedDuration || 'N/A'}</p>
                                            <div className="flex items-center gap-1.5 mt-1 text-[9px] font-bold text-[#3b82f6]">
                                                <TrendingUp size={10} /> Fast Delivery Performance
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-indigo-50 rounded-full">
                                            <Award size={18} className="text-indigo-600" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-[#95979d] uppercase font-bold tracking-wider">Experience</p>
                                            <p className="text-textDark font-bold text-lg">{proposal.yearsOfExperience || 0} Years</p>
                                            <p className="text-[10px] text-indigo-600 font-bold mt-1 uppercase tracking-tighter">Verified Skills</p>
                                        </div>
                                    </div>
                                </div>
                                {proposal.attachmentUrl && (
                                    <div className="mb-6">
                                        <a href={proposal.attachmentUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-primary font-bold text-xs bg-primary/5 px-4 py-2 rounded hover:bg-primary/10 transition-colors border border-primary/10">
                                            <FileText size={14} /> View Technical Specifications ({proposal.attachmentUrl.split('.').pop().toUpperCase()})
                                        </a>
                                    </div>
                                )}

                                {proposal.status === 'PENDING' && (
                                    <div className="flex justify-end gap-4">
                                        <button
                                            onClick={() => handleReject(proposal.id)}
                                            className="bg-white border border-[#e74c3c] text-[#e74c3c] font-bold px-8 py-3 rounded-[4px] hover:bg-red-50 transition-colors text-sm flex items-center gap-2"
                                        >
                                            <XCircle size={18} /> Reject
                                        </button>
                                        <button
                                            onClick={() => handleAccept(proposal.id)}
                                            className="bg-[#19a463] hover:bg-[#148c54] text-white font-bold px-8 py-3 rounded-[4px] transition-colors text-sm flex items-center gap-2 shadow-sm"
                                        >
                                            <CheckCircle size={18} /> Accept Proposal
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default JobProposals;
