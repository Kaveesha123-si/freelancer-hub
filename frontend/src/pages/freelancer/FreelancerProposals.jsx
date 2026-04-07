import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchMyProposals, withdrawProposal, deleteProposal, reset as resetProposals } from '../../features/proposals/proposalSlice';
import { FileText, Clock, CheckCircle2, XCircle, AlertCircle, ChevronLeft, Search, Filter, ArrowRight, Trash2, Edit2, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const FreelancerProposals = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { proposals, isLoading, isError, message } = useSelector((state) => state.proposals);

    useEffect(() => {
        dispatch(fetchMyProposals());
        return () => {
            dispatch(resetProposals());
        };
    }, [dispatch]);

    const handleWithdraw = (id) => {
        if (window.confirm('Are you sure you want to withdraw this proposal?')) {
            dispatch(withdrawProposal(id));
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to permanently delete this proposal record?')) {
            try {
                const result = await dispatch(deleteProposal(id)).unwrap();
                // Success is handled by the slice filtering out the ID
            } catch (err) {
                alert(`Delete failed: ${err}. Please ensure your backend is restarted and running the latest code.`);
            }
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'recently';
        try {
            return formatDistanceToNow(new Date(dateString), { addSuffix: true });
        } catch (e) {
            return 'recently';
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'PENDING':
                return (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full border border-amber-100">
                        <Clock size={12} /> Pending
                    </span>
                );
            case 'ACCEPTED':
                return (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100">
                        <CheckCircle2 size={12} /> Accepted
                    </span>
                );
            case 'REJECTED':
                return (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-rose-50 text-rose-700 text-xs font-bold rounded-full border border-rose-100">
                        <XCircle size={12} /> Rejected
                    </span>
                );
            case 'WITHDRAWN':
                return (
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-500 text-xs font-bold rounded-full border border-slate-200">
                        <AlertCircle size={12} /> Withdrawn
                    </span>
                );
            default:
                return <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-full">{status}</span>;
        }
    };

    return (
        <div className="w-full bg-[#f9f9f9] min-h-[90vh] pb-20 font-sans">
            <div className="max-w-[1200px] mx-auto px-6 lg:px-12 pt-10">

                {/* Breadcrumbs / Back */}
                <div className="mb-8">
                    <button onClick={() => navigate('/freelancer/dashboard')} className="flex items-center text-[#62646a] hover:text-primary font-semibold mb-6 transition-colors">
                        <ChevronLeft size={20} className="mr-1" /> Back to Dashboard
                    </button>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h1 className="text-3xl font-bold text-textDark tracking-tight mb-2">My Proposals</h1>
                            <p className="text-[#62646a]">Manage and track all your job applications in one place.</p>
                        </div>
                        <Link to="/jobs" className="bg-primary text-white px-6 py-3 rounded font-bold hover:bg-primaryHover transition-colors flex items-center gap-2 whitespace-nowrap text-sm">
                            <Search size={18} /> Find More Jobs
                        </Link>
                    </div>
                </div>

                {isError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-[4px] mb-8 flex items-center gap-3 font-semibold">
                        <AlertCircle size={20} /> Error: {message}
                    </div>
                )}

                {isLoading && proposals.length === 0 ? (
                    <div className="bg-white p-20 rounded-[4px] border border-border shadow-sm text-center">
                        <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-[#62646a] font-medium">Loading your proposals...</p>
                    </div>
                ) : proposals.length === 0 ? (
                    <div className="bg-white p-20 rounded-[4px] border border-border shadow-sm text-center">
                        <div className="bg-[#f5f5f5] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <FileText size={40} className="text-[#c5c6c9]" />
                        </div>
                        <h2 className="text-2xl font-bold text-textDark mb-3">No proposals yet</h2>
                        <p className="text-[#62646a] mb-8 max-w-md mx-auto">
                            You haven't submitted any proposals yet. Start browsing jobs and send your first proposal to get hired!
                        </p>
                        <Link to="/jobs" className="bg-primary text-white px-10 py-3 rounded font-bold hover:bg-primaryHover transition-colors inline-block">
                            Browse Jobs
                        </Link>
                    </div>
                ) : (
                    <div className="bg-white rounded-[4px] border border-border shadow-sm overflow-hidden animate-fade-in">
                        {/* Table Header */}
                        <div className="hidden md:grid grid-cols-12 gap-4 bg-[#fcfcfc] border-b border-border p-5 text-xs font-bold text-[#95979d] uppercase tracking-wider">
                            <div className="col-span-5 text-left">Job / Project</div>
                            <div className="col-span-2 text-center">Status</div>
                            <div className="col-span-2 text-center">Your Bid</div>
                            <div className="col-span-1 text-center">Delivery</div>
                            <div className="col-span-2 text-right">Actions</div>
                        </div>

                        {/* List Items */}
                        <div className="divide-y divide-border">
                            {proposals.map((proposal) => (
                                <div key={proposal.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-5 items-center hover:bg-[#fcfcfc] transition-colors group">
                                    {/* Job Info */}
                                    <div className="col-span-1 md:col-span-5">
                                        <div className="flex flex-col">
                                            <h3 className="font-bold text-[#222325] text-[15px] group-hover:text-primary transition-colors cursor-pointer" onClick={() => navigate(`/freelancer/job/${proposal.jobId}/apply`)}>
                                                {proposal.jobTitle || `Project #${proposal.jobId.substring(0, 8)}`}
                                            </h3>
                                            <span className="text-[11px] text-[#95979d] mt-1 font-medium flex items-center gap-1.5">
                                                Submitted {formatDate(proposal.submittedAt || proposal.createdAt)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Status (Mobile) */}
                                    <div className="md:hidden flex justify-between items-center py-2 border-y border-border/50">
                                        <span className="text-xs font-bold text-[#b5b6ba]">STATUS</span>
                                        {getStatusBadge(proposal.status)}
                                    </div>

                                    {/* Status (Desktop) */}
                                    <div className="hidden md:flex col-span-2 justify-center">
                                        {getStatusBadge(proposal.status)}
                                    </div>

                                    {/* Bid Amount (Desktop) */}
                                    <div className="hidden md:block col-span-2 text-center">
                                        <span className="font-bold text-textDark">${proposal.bidAmount?.toLocaleString()}</span>
                                    </div>

                                    {/* Delivery (Desktop) */}
                                    <div className="hidden md:block col-span-1 text-center">
                                        <span className="text-sm text-[#62646a] font-medium">{proposal.estimatedDuration || '—'}</span>
                                    </div>

                                    {/* Mobile Bid/Delivery Context */}
                                    <div className="md:hidden grid grid-cols-2 gap-4 py-2 border-b border-border/50">
                                        <div>
                                            <span className="block text-[10px] font-bold text-[#b5b6ba] uppercase mb-1">Your Bid</span>
                                            <span className="font-bold text-textDark">${proposal.bidAmount?.toLocaleString()}</span>
                                        </div>
                                        <div>
                                            <span className="block text-[10px] font-bold text-[#b5b6ba] uppercase mb-1">Delivery</span>
                                            <span className="text-sm text-[#62646a] font-medium">{proposal.estimatedDuration || '—'}</span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="col-span-1 md:col-span-2 flex justify-end gap-3 pt-3 md:pt-0">
                                        <Link
                                            to={`/freelancer/proposal/${proposal.id}`}
                                            className="text-xs font-bold text-primary border border-primary/20 hover:bg-primary/5 px-3 py-2 rounded transition-colors flex items-center gap-1.5"
                                        >
                                            <ExternalLink size={12} /> View Details
                                        </Link>
                                        {proposal.status === 'PENDING' && (
                                            <button
                                                onClick={() => handleWithdraw(proposal.id)}
                                                className="text-xs font-bold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded transition-colors"
                                            >
                                                Withdraw
                                            </button>
                                        )}
                                        {['PENDING', 'WITHDRAWN', 'REJECTED'].includes(proposal.status) && (
                                            <button
                                                onClick={() => handleDelete(proposal.id)}
                                                className="text-xs font-bold text-gray-400 hover:text-rose-600 hover:bg-rose-50 px-3 py-2 rounded transition-colors flex items-center gap-1"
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

                {/* Info Card */}
                <div className="mt-12 bg-white p-8 rounded-[4px] border-l-4 border-l-primary shadow-sm border-y border-r border-border">
                    <div className="flex gap-5">
                        <div className="bg-primary/10 p-3 rounded-full text-primary shrink-0 h-fit">
                            <Info size={24} />
                        </div>
                        <div>
                            <h4 className="text-lg font-bold text-textDark mb-2">About Your Proposals</h4>
                            <p className="text-[#62646a] text-sm leading-relaxed max-w-2xl">
                                Clients can see your cover letter, bid amount, and relevant qualifications. While a proposal is
                                <strong> Pending</strong>, you can still withdraw or update it. Once a client
                                <strong> Accepts</strong>, a contract is generated, and you can start working on the project!
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FreelancerProposals;
