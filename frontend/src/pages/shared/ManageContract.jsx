import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFreelancerContracts, fetchClientContracts, updateContractStatus, addSituationUpdate, reset } from '../../features/contracts/contractSlice';
import { getUnreadCount } from '../../features/messages/messageSlice';
import contractService from '../../features/contracts/contractService';
import {
    FaArrowLeft, FaCheckCircle, FaClock, FaCommentAlt,
    FaFileInvoiceDollar, FaRegLifeRing, FaCalendarCheck,
    FaPaperPlane, FaUserCircle, FaInfoCircle
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import ChatBox from '../../components/chat/ChatBox';

const ManageContract = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { unreadCounts } = useSelector((state) => state.messages);
    const [contract, setContract] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [updateForm, setUpdateForm] = useState({
        status: '',
        message: ''
    });
    const [isChatOpen, setIsChatOpen] = useState(false);

    const isFreelancer = user?.role === 'ROLE_FREELANCER';

    const loadContract = async () => {
        setLoading(true);
        try {
            const data = await contractService.getContractById(id);
            setContract(data);
            setUpdateForm(prev => ({ ...prev, status: data.status }));
        } catch (error) {
            toast.error("Failed to load project details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadContract();
        dispatch(getUnreadCount(id));

        // Poll for unread count every 10 seconds while on this page
        const interval = setInterval(() => {
            if (!isChatOpen) {
                dispatch(getUnreadCount(id));
            }
        }, 10000);

        return () => clearInterval(interval);
    }, [id, dispatch, isChatOpen]);

    const handleSituationUpdate = async (e) => {
        e.preventDefault();
        if (!updateForm.message.trim()) {
            toast.error("Please provide a status message");
            return;
        }

        setUpdating(true);
        try {
            const result = await dispatch(addSituationUpdate({
                id,
                status: updateForm.status,
                message: updateForm.message
            })).unwrap();

            setContract(result);
            setUpdateForm({ ...updateForm, message: '' });
            toast.success("Project status updated successfully!");
        } catch (error) {
            console.error("Status update error:", error);
            const errMsg = error.response?.data?.message || error.message || "Failed to update status";
            toast.error(errMsg);
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!contract) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-16 text-center">
                <h2 className="text-2xl font-bold text-textDark mb-4">Contract not found</h2>
                <Link to="/" className="text-primary font-bold">Return to Dashboard</Link>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <Link to={isFreelancer ? "/freelancer/contracts" : "/client/dashboard"} className="flex items-center gap-2 text-textMuted hover:text-primary font-bold mb-6 transition-colors group">
                <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" /> Back to projects
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Details & Updates */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Header Card */}
                    <div className="bg-white rounded-2xl border border-border shadow-sm p-8">
                        <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                            <div>
                                <h1 className="text-3xl font-black text-textDark mb-2">{contract.jobTitle || 'Collaboration Project'}</h1>
                                <p className="text-textMuted font-medium flex items-center gap-2">
                                    Contract ID: <span className="text-textDark font-bold">{contract.id}</span>
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setIsChatOpen(!isChatOpen)}
                                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-black flex items-center gap-2 shadow-lg transition-all hover:scale-105 relative"
                                >
                                    <FaCommentAlt size={16} /> {isChatOpen ? 'Close Chat' : 'Message ' + (isFreelancer ? 'Client' : 'Freelancer')}
                                    {!isChatOpen && unreadCounts[id] > 0 && (
                                        <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-full border-2 border-white shadow-xl">
                                            {unreadCounts[id]}
                                        </span>
                                    )}
                                </button>
                                <div className={`px-4 py-2 rounded-xl text-sm font-black uppercase tracking-widest flex items-center gap-2 ${contract.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-primary/10 text-primary'
                                    }`}>
                                    {contract.status === 'COMPLETED' ? <FaCheckCircle /> : <FaClock />} {contract.status}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-border/50">
                            <div>
                                <p className="text-[10px] font-black text-textMuted uppercase mb-1">Agreed Budget</p>
                                <p className="text-lg font-black text-green-600">${contract.agreedBudget?.toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-textMuted uppercase mb-1">Start Date</p>
                                <p className="text-sm font-bold text-textDark">{new Date(contract.startDate).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-textMuted uppercase mb-1">Freelancer</p>
                                <p className="text-sm font-bold text-textDark truncate">{contract.freelancerName}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-textMuted uppercase mb-1">Next Milestone</p>
                                <p className="text-sm font-bold text-primary">Initial Delivery</p>
                            </div>
                        </div>
                    </div>

                    {/* Situation Updates Feed */}
                    <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
                        <div className="bg-slate-50 p-6 border-b border-border/50 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-textDark flex items-center gap-3">
                                <FaCommentAlt size={18} className="text-primary" /> Project History & Situation
                            </h2>
                            <span className="bg-white px-3 py-1 rounded-full text-xs font-black text-textMuted border border-border">
                                {contract.situationUpdates?.length || 0} UPDATES
                            </span>
                        </div>

                        <div className="p-8">
                            <div className="relative space-y-12 before:absolute before:left-5 before:top-2 before:bottom-2 before:w-px before:bg-slate-100">
                                {contract.situationUpdates && contract.situationUpdates.length > 0 ? (
                                    [...contract.situationUpdates].reverse().map((update, i) => (
                                        <div key={i} className="relative pl-12">
                                            <div className={`absolute left-0 w-10 h-10 rounded-full flex items-center justify-center text-white border-4 border-white shadow-sm font-bold text-xs ${i === 0 ? 'bg-primary' : 'bg-slate-300'
                                                }`}>
                                                {update.status?.charAt(0)}
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-3">
                                                    <span className="font-black text-textDark">{update.status}</span>
                                                    <span className="text-[10px] font-bold text-textMuted uppercase bg-slate-50 px-2 py-0.5 rounded border border-border/50">
                                                        {new Date(update.updatedAt).toLocaleString()}
                                                    </span>
                                                </div>
                                                <p className="text-textMain text-sm leading-relaxed mt-2 bg-slate-50/50 p-4 rounded-xl border border-border/30 italic">
                                                    "{update.message}"
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-6">
                                        <p className="text-textMuted italic">No updates provided yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Actions & Info */}
                <div className="space-y-6">
                    {/* Situation Update Form (Freelancer only) */}
                    {isFreelancer && contract.status !== 'COMPLETED' && (
                        <div className="bg-white rounded-2xl border border-border shadow-sm p-6 bg-indigo-50/30 border-indigo-100">
                            <h3 className="text-lg font-bold text-textDark mb-4 flex items-center gap-2">
                                <FaPaperPlane className="text-indigo-600" /> Update Current Situation
                            </h3>
                            <form onSubmit={handleSituationUpdate} className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-black text-textMuted uppercase mb-2 block">New Status</label>
                                    <select
                                        className="w-full bg-white border border-border rounded-xl px-4 py-3 outline-none focus:border-indigo-500 font-bold text-sm"
                                        value={updateForm.status}
                                        onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
                                    >
                                        <option value="STARTED">Project Started</option>
                                        <option value="IN_PROGRESS">Working & Making Progress</option>
                                        <option value="DISPUTED">Help Required / Blocked</option>
                                        <option value="COMPLETED">Project Completed</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-textMuted uppercase mb-2 block">Describe Situation</label>
                                    <textarea
                                        className="w-full bg-white border border-border rounded-xl px-4 py-3 outline-none focus:border-indigo-500 font-medium text-sm min-h-[120px]"
                                        placeholder="e.g., Finished the first draft, waiting for feedback..."
                                        value={updateForm.message}
                                        onChange={(e) => setUpdateForm({ ...updateForm, message: e.target.value })}
                                    ></textarea>
                                </div>
                                <button
                                    type="submit"
                                    disabled={updating}
                                    className="w-full btn-primary py-4 bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200/50 flex items-center justify-center gap-2"
                                >
                                    {updating ? 'Updating...' : <><FaPaperPlane /> Send Progress Report</>}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Quick Stats/Summary */}
                    <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
                        <h3 className="text-lg font-bold text-textDark mb-6 flex items-center gap-2">
                            <FaFileInvoiceDollar className="text-primary" /> Financial Overview
                        </h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-textMuted font-bold uppercase text-[10px]">Total Contract</span>
                                <span className="font-black text-textDark">${contract.agreedBudget?.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-textMuted font-bold uppercase text-[10px]">Funds Escrowed</span>
                                <span className="font-bold text-emerald-600 flex items-center gap-1">
                                    <FaCheckCircle size={10} /> 100% Secure
                                </span>
                            </div>
                            <div className="h-px bg-border/50 my-2"></div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-textMuted font-bold uppercase text-[10px]">Payment Method</span>
                                <span className="text-textDark font-bold flex items-center gap-1">
                                    Visa **** 4242
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Support */}
                    <div className="bg-slate-50 rounded-2xl p-6 border border-border shadow-inner">
                        <div className="flex items-center gap-3 mb-4">
                            <FaRegLifeRing className="text-primary text-xl" />
                            <h4 className="font-bold text-textDark">Need assistance?</h4>
                        </div>
                        <p className="text-xs text-textMuted leading-relaxed mb-4 font-medium">
                            If you're having trouble with this contract or need to discuss mediation, our support team is available 24/7.
                        </p>
                        <button className="text-primary font-bold text-xs hover:underline flex items-center gap-1">
                            Contact Support <FaArrowLeft className="rotate-180" size={10} />
                        </button>
                    </div>
                </div>
            </div>

            {isChatOpen && (
                <ChatBox
                    contractId={id}
                    otherPartyName={isFreelancer ? 'Client' : contract.freelancerName}
                    onClose={() => setIsChatOpen(false)}
                />
            )}
        </div>
    );
};

export default ManageContract;
