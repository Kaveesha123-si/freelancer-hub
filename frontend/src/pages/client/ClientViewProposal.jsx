import { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobProposals, acceptProposal, rejectProposal, reset } from '../../features/proposals/proposalSlice';
import { fetchJobById, reset as resetJobs } from '../../features/jobs/jobSlice';
import { predictProposal, reset as resetAI } from '../../features/ai/aiSlice';
import { ChevronLeft, Calendar, DollarSign, Clock, FileText, CheckCircle, XCircle, Award, Target, ExternalLink, User, ShieldCheck, Zap } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'react-toastify';

const ClientViewProposal = () => {
    const { id: proposalId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { proposals = [], isLoading: proposalsLoading } = useSelector((state) => state.proposals || {});
    const { currentJob, isLoading: jobLoading } = useSelector((state) => state.jobs || {});
    const { successPrediction, isLoading: aiLoading } = useSelector((state) => state.ai || {});

    // Finding the specific proposal from the list
    const proposal = proposals.find((p) => p.id === proposalId);

    useEffect(() => {
        if (proposalId) {
            dispatch(predictProposal(proposalId));
        }

        if (proposal) {
            dispatch(fetchJobById(proposal.jobId));
        }

        return () => {
            dispatch(resetAI());
        };
    }, [dispatch, proposalId, proposal]);

    const handleAccept = async () => {
        const result = await dispatch(acceptProposal(id));
        if (!result.error) {
            toast.success('Proposal accepted! Contract created.');
            navigate('/client/dashboard');
        } else {
            toast.error(result.payload || 'Failed to accept');
        }
    };

    const handleReject = async () => {
        const result = await dispatch(rejectProposal(id));
        if (!result.error) {
            toast.info('Proposal rejected.');
            navigate(-1);
        } else {
            toast.error(result.payload || 'Failed to reject');
        }
    };

    const formatDate = (dateStr) => {
        try { return formatDistanceToNow(new Date(dateStr), { addSuffix: true }); }
        catch { return 'Recently'; }
    };

    if (proposalsLoading || jobLoading) {
        return (
            <div className="min-h-screen bg-[#fbfbfb] flex items-center justify-center">
                <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
        );
    }

    if (!proposal) {
        return (
            <div className="min-h-screen bg-[#fbfbfb] flex flex-col items-center justify-center p-6 text-center">
                <ShieldCheck size={64} className="text-gray-300 mb-4" />
                <h2 className="text-2xl font-bold text-textDark mb-2">Proposal context lost</h2>
                <p className="text-[#62646a] mb-8 max-w-md">Please return to your Job Proposals list and select the proposal again to view details.</p>
                <Link to="/client/dashboard" className="bg-primary text-white font-bold py-3 px-8 rounded-lg shadow-lg">
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="w-full bg-[#fbfbfb] min-h-screen pb-24 font-sans text-[#222325]">
            <div className="max-w-[1100px] mx-auto px-6 lg:px-12 pt-10">
                <button onClick={() => navigate(-1)} className="flex items-center text-[#62646a] hover:text-primary font-bold mb-8 transition-colors group">
                    <ChevronLeft size={20} className="mr-1 group-hover:-translate-x-1 transition-transform" /> Back to Proposals List
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content Card */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white rounded-3xl border border-border/60 shadow-[0_4px_25px_rgba(0,0,0,0.03)] overflow-hidden">
                            {/* Header Section */}
                            <div className="p-8 md:p-10 border-b border-border/50 bg-gradient-to-r from-white to-slate-50/30">
                                <span className={
                                    `px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full mb-4 inline-block ${proposal.status === 'ACCEPTED' ? 'bg-[#eaf6f0] text-[#19a463]' :
                                        proposal.status === 'REJECTED' ? 'bg-red-50 text-red-500' :
                                            'bg-[#fff6e8] text-[#ffb33e]'
                                    }`
                                }>
                                    {proposal.status} Application
                                </span>
                                <h1 className="text-3xl font-black text-textDark tracking-tight mb-4">
                                    {proposal.freelancerName || "Candidate Proposal"}
                                </h1>
                                <div className="flex flex-wrap items-center gap-6 text-sm">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs uppercase">
                                            <Award size={16} />
                                        </div>
                                        <span className="font-bold text-[#62646a]">{proposal.yearsOfExperience}y Experience</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock size={16} className="text-slate-400" />
                                        <span className="text-slate-500 font-medium">Applied {formatDate(proposal.submittedAt)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 md:p-10 space-y-10">
                                <div>
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                        <FileText size={16} /> Cover Letter
                                    </h3>
                                    <div className="bg-slate-50/50 p-8 rounded-3xl border border-border/40 text-[#404145] leading-relaxed whitespace-pre-wrap font-medium shadow-inner">
                                        {proposal.coverLetter}
                                    </div>
                                </div>

                                {proposal.attachmentUrl && (
                                    <div>
                                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Provided Assets</h3>
                                        <a href={proposal.attachmentUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 bg-white border border-border/60 rounded-2xl hover:border-primary hover:shadow-md transition-all group">
                                            <div className="w-12 h-12 bg-primary/5 text-primary rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                                                <FileText size={24} />
                                            </div>
                                            <div className="flex-grow">
                                                <p className="font-bold text-textDark">Portfolio_Samples.pdf</p>
                                                <p className="text-xs text-[#95979d]">2.4 MB • PDF Document</p>
                                            </div>
                                            <ExternalLink size={18} className="text-slate-300 group-hover:text-primary" />
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Actions Card */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-3xl p-8 border border-border/60 shadow-[0_4px_25px_rgba(0,0,0,0.03)] sticky top-24">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-8">Offer Summary</h3>

                            <div className="space-y-6 mb-10">
                                <div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Proposed Budget</span>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-4xl font-black text-textDark">${proposal.bidAmount?.toLocaleString()}</span>
                                        {currentJob?.budget && (
                                            <span className={`text-xs font-bold ${proposal.bidAmount <= currentJob.budget ? 'text-[#19a463]' : 'text-red-500'}`}>
                                                ({proposal.bidAmount <= currentJob.budget ? 'Within Budget' : 'Over Budget'})
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Estimated Delivery</span>
                                    <span className="text-xl font-bold text-textDark flex items-center gap-2">
                                        <Clock size={18} className="text-primary" /> {proposal.estimatedDuration}
                                    </span>
                                </div>
                            </div>

                            {proposal.status === 'PENDING' ? (
                                <div className="space-y-3">
                                    <button
                                        onClick={handleAccept}
                                        className="w-full py-4 bg-[#19a463] hover:bg-[#148c54] text-white font-black rounded-2xl transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle size={20} /> Accept Proposal
                                    </button>
                                    <button
                                        onClick={handleReject}
                                        className="w-full py-4 bg-white border-2 border-red-100 text-red-500 font-bold rounded-2xl hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                                    >
                                        <XCircle size={18} /> Reject Application
                                    </button>
                                </div>
                            ) : (
                                <div className={`p-4 rounded-2xl text-center font-bold ${proposal.status === 'ACCEPTED' ? 'bg-[#eaf6f0] text-[#19a463]' : 'bg-red-50 text-red-500'}`}>
                                    Decision made: {proposal.status}
                                </div>
                            )}

                            <div className="mt-10 pt-8 border-t border-border/40">
                                <div className="bg-slate-50 p-6 rounded-2xl relative overflow-hidden group">
                                    <Target size={60} className="absolute -bottom-4 -right-4 text-primary opacity-5 group-hover:scale-110 transition-transform" />
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">AI Match Analysis</h4>

                                    {aiLoading ? (
                                        <div className="flex items-center gap-2 text-primary font-bold animate-pulse">
                                            <Zap size={16} className="animate-bounce" /> Calculating Success Probability...
                                        </div>
                                    ) : successPrediction ? (
                                        <>
                                            <div className="text-4xl font-black text-primary mb-2 italic tracking-tighter">
                                                {successPrediction.successProbability || successPrediction.matchPercentage || 85}%
                                                <span className="text-xs ml-2 not-italic text-[#62646a] font-bold uppercase tracking-widest">Confidence</span>
                                            </div>
                                            <p className="text-[10px] text-[#62646a] leading-relaxed font-medium">
                                                {successPrediction.prompt || successPrediction.message || "Based on freelancer's historical performance, skill alignment, and your project budget."}
                                            </p>

                                            {successPrediction.factors && (
                                                <div className="mt-4 space-y-2">
                                                    {successPrediction.factors.slice(0, 2).map((f, i) => (
                                                        <div key={i} className="flex justify-between items-center text-[9px] font-bold">
                                                            <span className="text-slate-500 uppercase">{f.name}</span>
                                                            <span className={f.score > 80 ? 'text-[#19a463]' : 'text-amber-500'}>{f.score}%</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="text-xs text-slate-400 font-bold italic">
                                            AI Analysis currently unavailable.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <Link to={`/reviews/user/${proposal.freelancerId}`} className="flex items-center justify-between p-6 bg-white border border-border/60 rounded-3xl hover:border-primary hover:shadow-md transition-all group">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-primary/5 group-hover:text-primary transition-colors">
                                    <User size={20} />
                                </div>
                                <div>
                                    <p className="text-xs font-black text-textDark group-hover:text-primary">Candidate Profile</p>
                                    <p className="text-[10px] text-slate-400">View history & reviews</p>
                                </div>
                            </div>
                            <ChevronLeft size={18} className="text-slate-300 rotate-180 group-hover:text-primary transition-colors" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClientViewProposal;
