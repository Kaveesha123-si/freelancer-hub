import { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyProposals, reset } from '../../features/proposals/proposalSlice';
import { ChevronLeft, Calendar, DollarSign, Clock, FileText, CheckCircle, Award, Target, ExternalLink, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const ViewProposal = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { proposals, isLoading } = useSelector((state) => state.proposals);
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        dispatch(fetchMyProposals());
        return () => dispatch(reset());
    }, [dispatch]);

    const proposal = proposals.find((p) => p.id === id);

    const formatDate = (dateStr) => {
        try { return formatDistanceToNow(new Date(dateStr), { addSuffix: true }); }
        catch { return 'Recently'; }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#fbfbfb] flex items-center justify-center">
                <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
        );
    }

    if (!proposal) {
        return (
            <div className="min-h-screen bg-[#fbfbfb] flex flex-col items-center justify-center p-6">
                <FileText size={64} className="text-gray-300 mb-4" />
                <h2 className="text-2xl font-bold text-textDark mb-2">Proposal not found</h2>
                <p className="text-[#62646a] mb-8">The proposal you are looking for doesn't exist or you don't have access.</p>
                <Link to="/freelancer/proposals" className="bg-primary text-white font-bold py-3 px-8 rounded-lg">
                    Back to My Proposals
                </Link>
            </div>
        );
    }

    return (
        <div className="w-full bg-[#fbfbfb] min-h-screen pb-24 font-sans text-[#222325]">
            <div className="max-w-[1000px] mx-auto px-6 lg:px-12 pt-10">
                <button onClick={() => navigate(-1)} className="flex items-center text-[#62646a] hover:text-primary font-bold mb-8 transition-colors group">
                    <ChevronLeft size={20} className="mr-1 group-hover:-translate-x-1 transition-transform" /> Back to My Proposals
                </button>

                <div className="bg-white rounded-3xl border border-border/60 shadow-[0_4px_20px_rgba(0,0,0,0.03)] overflow-hidden">
                    {/* Header Section */}
                    <div className="p-8 md:p-12 border-b border-border/50 bg-gradient-to-r from-white to-slate-50/50">
                        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                            <div className="flex-grow">
                                <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full mb-4 inline-block">
                                    Submitted Proposal
                                </span>
                                <h1 className="text-3xl md:text-4xl font-black text-textDark tracking-tight mb-4">
                                    {proposal.jobTitle || "Untitled Project"}
                                </h1>
                                <div className="flex flex-wrap items-center gap-4 text-sm text-[#62646a] font-medium">
                                    <div className="flex items-center gap-1.5">
                                        <Calendar size={16} className="text-slate-400" />
                                        {formatDate(proposal.submittedAt)}
                                    </div>
                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                    <div className="flex items-center gap-1.5">
                                        <CheckCircle size={16} className={proposal.status === 'ACCEPTED' ? 'text-[#19a463]' : proposal.status === 'REJECTED' ? 'text-red-500' : 'text-[#ffb33e]'} />
                                        <span className="font-bold uppercase tracking-wider text-[11px]">{proposal.status}</span>
                                    </div>
                                </div>
                            </div>
                            <Link
                                to={`/freelancer/job/${proposal.jobId}/apply`}
                                className="bg-white border-2 border-border/60 hover:border-primary hover:text-primary text-[#62646a] font-black py-3 px-8 rounded-2xl transition-all shadow-sm flex items-center gap-2 whitespace-nowrap"
                            >
                                Edit Proposal
                            </Link>
                        </div>
                    </div>

                    <div className="p-8 md:p-12">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                            {/* Left Column: Cover Letter and Details */}
                            <div className="lg:col-span-2 space-y-10">
                                <div>
                                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                        <FileText size={16} /> Cover Letter
                                    </h3>
                                    <div className="prose prose-slate max-w-none">
                                        <div className="bg-slate-50/50 p-8 rounded-3xl border border-border/40 text-[#404145] leading-relaxed whitespace-pre-wrap font-medium">
                                            {proposal.coverLetter}
                                        </div>
                                    </div>
                                </div>

                                {proposal.attachmentUrl && (
                                    <div>
                                        <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Attachments</h3>
                                        <a href={proposal.attachmentUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 bg-white border border-border/60 rounded-2xl hover:border-primary hover:shadow-md transition-all group">
                                            <div className="w-12 h-12 bg-primary/5 text-primary rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                                                <FileText size={24} />
                                            </div>
                                            <div className="flex-grow">
                                                <p className="font-bold text-textDark">technical-specifications.pdf</p>
                                                <p className="text-xs text-[#95979d]">Document • PDF</p>
                                            </div>
                                            <ExternalLink size={18} className="text-slate-300 group-hover:text-primary" />
                                        </a>
                                    </div>
                                )}
                            </div>

                            {/* Right Column: Financials and Verification */}
                            <div className="space-y-8">
                                <div className="bg-slate-50/80 rounded-3xl p-8 border border-border/40">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Proposal Details</h3>
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center pb-4 border-b border-border/40">
                                            <span className="text-sm text-[#62646a] font-medium">Bid Amount</span>
                                            <span className="text-xl font-bold text-textDark">${proposal.bidAmount?.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between items-center pb-4 border-b border-border/40">
                                            <span className="text-sm text-[#62646a] font-medium">Est. Duration</span>
                                            <span className="text-lg font-bold text-textDark">{proposal.estimatedDuration}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-[#62646a] font-medium">Experience Level</span>
                                            <span className="text-lg font-bold text-textDark">{proposal.yearsOfExperience} Years</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-3xl p-8 border border-primary/10 shadow-[0_8px_30px_rgba(25,164,99,0.05)] relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                        <Target size={80} className="text-primary" />
                                    </div>
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                        <Award size={16} className="text-primary" /> AI Match Analysis
                                    </h3>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="text-4xl font-black text-primary italic">94%</div>
                                        <div className="text-[10px] font-black text-slate-400 uppercase leading-tight">Match<br />Confidence</div>
                                    </div>
                                    <p className="text-xs text-[#62646a] leading-relaxed">
                                        Your skills and experience align perfectly with this project requirements. Clients usually prioritize high-match proposals.
                                    </p>
                                </div>

                                <div className="p-6 border border-border/60 rounded-3xl">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                                            <User size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Submitted By</p>
                                            <p className="font-bold text-textDark">{user.firstName} {user.lastName}</p>
                                        </div>
                                    </div>
                                    <p className="text-[10px] text-slate-400 leading-relaxed italic">
                                        This is a digital record of your submission. Any changes made will be visible to the client immediately.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ViewProposal;
