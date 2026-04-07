import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchFreelancerContracts, reset } from '../../features/contracts/contractSlice';
import { FaProjectDiagram, FaCalendarAlt, FaMoneyBillWave, FaChevronRight, FaClock } from 'react-icons/fa';

const FreelancerContracts = () => {
    const dispatch = useDispatch();
    const { contracts, isLoading, isError, message } = useSelector((state) => state.contracts);

    useEffect(() => {
        dispatch(fetchFreelancerContracts());
        return () => dispatch(reset());
    }, [dispatch]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'ACTIVE': return 'bg-blue-100 text-blue-700';
            case 'STARTED': return 'bg-indigo-100 text-indigo-700';
            case 'IN_PROGRESS': return 'bg-yellow-100 text-yellow-700';
            case 'COMPLETED': return 'bg-green-100 text-green-700';
            case 'CANCELLED': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-textDark mb-2">My Active Contracts</h1>
                    <p className="text-textMuted font-medium">Manage your ongoing projects and provide status updates to clients.</p>
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-primary bg-primary/5 px-4 py-2 rounded-full border border-primary/10">
                    <FaProjectDiagram /> {contracts.length} Active Projects
                </div>
            </div>

            {isError && (
                <div className="p-4 mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl font-medium">
                    {message}
                </div>
            )}

            {contracts.length === 0 ? (
                <div className="text-center py-24 bg-white rounded-2xl border border-dashed border-border shadow-sm">
                    <div className="text-6xl mb-4">💼</div>
                    <h3 className="text-xl font-bold text-textDark mb-2">No active contracts found</h3>
                    <p className="text-textMuted mb-8 max-w-sm mx-auto">Apply for jobs to start your first project and build your reputation!</p>
                    <Link to="/jobs" className="btn-primary px-8">Browse Jobs</Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {contracts.map((contract) => (
                        <div key={contract.id} className="bg-white rounded-2xl border border-border shadow-sm hover:shadow-md transition-all overflow-hidden group">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${getStatusColor(contract.status)}`}>
                                        {contract.status}
                                    </span>
                                    <span className="text-textMuted text-xs font-bold flex items-center gap-1">
                                        <FaClock size={10} /> {new Date(contract.startDate).toLocaleDateString()}
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-textDark mb-2 line-clamp-1 group-hover:text-primary transition-colors">
                                    {contract.jobTitle || 'Custom Project'}
                                </h3>
                                <p className="text-sm text-textMuted mb-6 font-medium">Agreement for ${contract.agreedBudget?.toLocaleString()}</p>

                                <div className="space-y-3 mb-6">
                                    <div className="flex items-center gap-3 text-sm text-textMain font-medium">
                                        <FaCalendarAlt className="text-slate-400" />
                                        <span>Started {new Date(contract.startDate).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-textMain font-medium">
                                        <FaMoneyBillWave className="text-slate-400" />
                                        <span className="text-green-600 font-bold">${contract.agreedBudget?.toLocaleString()}</span>
                                    </div>
                                </div>

                                <Link
                                    to={`/contract/${contract.id}`}
                                    className="w-full flex items-center justify-center gap-2 py-3 bg-slate-50 hover:bg-slate-100 text-textDark font-bold rounded-xl border border-border/50 transition-colors"
                                >
                                    Manage Project <FaChevronRight size={10} />
                                </Link>
                            </div>

                            {/* Progress bar (Visual only for now) */}
                            <div className="h-1 w-full bg-slate-100">
                                <div
                                    className={`h-full ${contract.status === 'COMPLETED' ? 'bg-green-500' : 'bg-primary'}`}
                                    style={{ width: contract.status === 'COMPLETED' ? '100%' : '35%' }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FreelancerContracts;
