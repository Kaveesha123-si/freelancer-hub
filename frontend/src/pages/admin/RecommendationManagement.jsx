import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
    getRecommendations,
    createRecommendation,
    updateRecommendation,
    deleteRecommendation,
    reset
} from '../../features/recommendations/recommendationSlice';
import { fetchPublicJobs } from '../../features/jobs/jobSlice';
import { getAllFreelancers } from '../../features/admin/adminSlice';
import aiService from '../../features/ai/aiService';
import {
    Plus, Edit2, Trash2, Search, Filter,
    CheckCircle, XCircle, Star, Award,
    BarChart2, Users, Briefcase, Zap,
    Sparkles, RefreshCw
} from 'lucide-react';
import { toast } from 'react-toastify';

const RecommendationManagement = () => {
    const dispatch = useDispatch();
    const { recommendations, isLoading, isError, message } = useSelector((state) => state.recommendations);
    const { jobs } = useSelector((state) => state.jobs);
    const { freelancers } = useSelector((state) => state.admin);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedRecommendation, setSelectedRecommendation] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [minScore, setMinScore] = useState(0);
    const [isPredicting, setIsPredicting] = useState(false);

    const [formData, setFormData] = useState({
        jobId: '',
        freelancerId: '',
        matchScore: 0,
        successRate: 0,
        rank: 1,
        status: 'ACTIVE',
        matchedSkills: ''
    });

    useEffect(() => {
        dispatch(getRecommendations());
        dispatch(fetchPublicJobs());
        dispatch(getAllFreelancers());

        return () => {
            dispatch(reset());
        };
    }, [dispatch]);

    useEffect(() => {
        if (isError) {
            toast.error(message);
            dispatch(reset());
        }
    }, [isError, message, dispatch]);

    const handleOpenModal = (rec = null) => {
        if (rec) {
            setEditMode(true);
            setSelectedRecommendation(rec);
            setFormData({
                jobId: rec.jobId,
                freelancerId: rec.freelancerId,
                matchScore: rec.matchScore,
                successRate: rec.successRate,
                rank: rec.rank,
                status: rec.status,
                matchedSkills: rec.matchedSkills ? rec.matchedSkills.join(', ') : ''
            });
        } else {
            setEditMode(false);
            setSelectedRecommendation(null);
            setFormData({
                jobId: '',
                freelancerId: '',
                matchScore: 0,
                successRate: 0,
                rank: 1,
                status: 'ACTIVE',
                matchedSkills: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditMode(false);
        setSelectedRecommendation(null);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'matchScore' || name === 'successRate' || name === 'rank' ? Number(value) : value
        }));
    };

    const handlePredict = async () => {
        if (!formData.jobId || !formData.freelancerId) {
            toast.warning('Please select both a Job and a Freelancer first.');
            return;
        }

        setIsPredicting(true);
        try {
            const data = await aiService.getPredictMatch(formData.jobId, formData.freelancerId);
            setFormData(prev => ({
                ...prev,
                matchScore: Math.round(data.matchPercentage || 0),
                successRate: Math.round(data.predictedSuccessRate || 0),
                matchedSkills: data.matchedSkills ? data.matchedSkills.join(', ') : prev.matchedSkills
            }));
            toast.success('AI Prediction successful!');
        } catch (error) {
            toast.error('Failed to get AI prediction.');
        } finally {
            setIsPredicting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = {
            ...formData,
            matchedSkills: formData.matchedSkills.split(',').map(s => s.trim()).filter(s => s !== '')
        };

        if (editMode) {
            const result = await dispatch(updateRecommendation({ id: selectedRecommendation.id, recommendationData: payload }));
            if (updateRecommendation.fulfilled.match(result)) {
                toast.success('Recommendation updated successfully');
                handleCloseModal();
            }
        } else {
            const result = await dispatch(createRecommendation(payload));
            if (createRecommendation.fulfilled.match(result)) {
                toast.success('Recommendation created successfully');
                handleCloseModal();
            }
        }
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this recommendation?')) {
            dispatch(deleteRecommendation(id));
            toast.success('Recommendation deleted successfully');
        }
    };

    const getJobTitle = (id) => jobs.find(j => j.id === id)?.title || 'Unknown Job';
    const getFreelancerName = (id) => {
        const f = freelancers.find(f => f.id === id);
        return f ? `${f.firstName} ${f.lastName}` : 'Unknown Freelancer';
    };

    const filteredRecommendations = recommendations.filter(rec => {
        const matchesSearch = getJobTitle(rec.jobId).toLowerCase().includes(searchTerm.toLowerCase()) ||
            getFreelancerName(rec.freelancerId).toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || rec.status === statusFilter;
        const matchesScore = rec.matchScore >= minScore;

        return matchesSearch && matchesStatus && matchesScore;
    });

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex flex-col md:flex-row items-center gap-4 flex-grow max-w-4xl">
                    <div className="relative group flex-grow w-full md:w-auto">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Search by Job or Freelancer..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-12 pr-4 font-bold text-textDark focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all shadow-sm"
                        />
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
                            <Filter size={16} className="text-slate-400" />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="bg-transparent font-bold text-xs text-textDark outline-none cursor-pointer"
                            >
                                <option value="ALL">All Status</option>
                                <option value="ACTIVE">Active Only</option>
                                <option value="INACTIVE">Inactive Only</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm flex-grow md:flex-grow-0">
                            <Star size={16} className="text-amber-400" />
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Min Score:</span>
                            <input
                                type="number"
                                value={minScore}
                                onChange={(e) => setMinScore(Number(e.target.value))}
                                className="w-12 bg-transparent font-bold text-xs text-textDark outline-none"
                                min="0"
                                max="100"
                            />
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center justify-center gap-2 px-8 py-3.5 bg-primary text-white rounded-xl font-black text-sm uppercase tracking-widest hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 whitespace-nowrap"
                >
                    <Plus size={18} />
                    New Recommendation
                </button>
            </div>

            {/* Recommendations Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50/50">
                            <tr>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-slate-500 uppercase tracking-widest">Target Job</th>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-slate-500 uppercase tracking-widest">Freelancer Stats</th>
                                <th className="px-8 py-5 text-center text-[11px] font-black text-slate-500 uppercase tracking-widest">Scores</th>
                                <th className="px-8 py-5 text-left text-[11px] font-black text-slate-500 uppercase tracking-widest">Top Skills</th>
                                <th className="px-8 py-5 text-center text-[11px] font-black text-slate-500 uppercase tracking-widest">Rank</th>
                                <th className="px-8 py-5 text-center text-[11px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-5 text-right text-[11px] font-black text-slate-500 uppercase tracking-widest">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                            {filteredRecommendations.map((rec) => (
                                <tr key={rec.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-8 py-5 whitespace-nowrap">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-textDark tracking-tight">{getJobTitle(rec.jobId)}</span>
                                            <span className="text-[10px] text-textMuted font-mono mt-1">ID: {rec.jobId}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm">
                                                <Users size={18} />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-black text-textDark tracking-tight">{getFreelancerName(rec.freelancerId)}</span>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-black uppercase">{freelancers.find(f => f.id === rec.freelancerId)?.experienceYears || 0}Y EXP</span>
                                                    <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded font-black uppercase text-center min-w-[50px]">{freelancers.find(f => f.id === rec.freelancerId)?.completedJobsCount || 0} JOBS</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 whitespace-nowrap">
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="flex items-center gap-3 w-32">
                                                <div className="flex-grow bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                                    <div className="bg-primary h-full rounded-full" style={{ width: `${rec.matchScore}%` }}></div>
                                                </div>
                                                <span className="text-[11px] font-black text-primary w-8">{rec.matchScore}%</span>
                                            </div>
                                            <div className="flex items-center gap-3 w-32">
                                                <div className="flex-grow bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${rec.successRate}%` }}></div>
                                                </div>
                                                <span className="text-[11px] font-black text-emerald-600 w-8">{rec.successRate}%</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-center whitespace-nowrap">
                                        <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-textDark text-xs font-black ring-4 ring-slate-50">
                                            #{rec.rank}
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-center whitespace-nowrap">
                                        <span className={`px-3 py-1 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest rounded-full border ${rec.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${rec.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-slate-400'}`}></div>
                                            {rec.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 text-right whitespace-nowrap">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => handleOpenModal(rec)}
                                                className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                                                title="Edit"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(rec.id)}
                                                className="p-2 text-slate-400 hover:text-danger hover:bg-danger/5 rounded-lg transition-all"
                                                title="Delete"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredRecommendations.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-8 py-16 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
                                                <Zap size={32} />
                                            </div>
                                            <div className="text-slate-500 font-bold">No recommendations found. Create your first target recommendation.</div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={handleCloseModal}></div>
                    <div className="relative bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        {/* Modal Header */}
                        <div className="bg-slate-50 border-b border-slate-100 px-8 py-6">
                            <h3 className="text-xl font-black text-textDark uppercase tracking-tight flex items-center gap-3">
                                {editMode ? <Edit2 size={24} className="text-primary" /> : <Plus size={24} className="text-primary" />}
                                {editMode ? 'Update Recommendation' : 'Manual New Recommendation'}
                            </h3>
                            <p className="text-slate-500 text-xs font-bold mt-1 tracking-wide uppercase">Provide ranking and match details for the specified Job/Freelancer pair.</p>
                        </div>

                        {/* Modal Body */}
                        <form onSubmit={handleSubmit} className="p-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Job Selection */}
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <Briefcase size={12} /> Target Job
                                    </label>
                                    <select
                                        name="jobId"
                                        value={formData.jobId}
                                        onChange={handleChange}
                                        required
                                        disabled={editMode}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 font-bold text-textDark focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all disabled:opacity-50"
                                    >
                                        <option value="">Select a Job</option>
                                        {jobs.map(job => (
                                            <option key={job.id} value={job.id}>{job.title}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Freelancer Selection */}
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <Users size={12} /> Target Freelancer
                                    </label>
                                    <select
                                        name="freelancerId"
                                        value={formData.freelancerId}
                                        onChange={handleChange}
                                        required
                                        disabled={editMode}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 font-bold text-textDark focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all disabled:opacity-50"
                                    >
                                        <option value="">Select a Freelancer</option>
                                        {freelancers.map(f => (
                                            <option key={f.id} value={f.id}>{f.firstName} {f.lastName}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Match Score */}
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <Star size={12} /> Match Score (0-100)
                                    </label>
                                    <input
                                        type="number"
                                        name="matchScore"
                                        min="0"
                                        max="100"
                                        value={formData.matchScore}
                                        onChange={handleChange}
                                        required
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 font-bold text-textDark focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all"
                                    />
                                </div>

                                {/* Success Rate */}
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <Award size={12} /> Predicted Success Rate (0-100)
                                    </label>
                                    <input
                                        type="number"
                                        name="successRate"
                                        min="0"
                                        max="100"
                                        value={formData.successRate}
                                        onChange={handleChange}
                                        required
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 font-bold text-textDark focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all"
                                    />
                                </div>

                                {/* Rank */}
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <BarChart2 size={12} /> Recommendation Rank
                                    </label>
                                    <input
                                        type="number"
                                        name="rank"
                                        min="1"
                                        value={formData.rank}
                                        onChange={handleChange}
                                        required
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 font-bold text-textDark focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all"
                                    />
                                </div>

                                {/* Status */}
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <CheckCircle size={12} /> Status
                                    </label>
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 font-bold text-textDark focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all"
                                    >
                                        <option value="ACTIVE">ACTIVE</option>
                                        <option value="INACTIVE">INACTIVE</option>
                                    </select>
                                </div>

                                {/* Matched Skills */}
                                <div className="col-span-full space-y-2">
                                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        Matched Skills (comma separated)
                                    </label>
                                    <input
                                        type="text"
                                        name="matchedSkills"
                                        value={formData.matchedSkills}
                                        onChange={handleChange}
                                        placeholder="e.g. React, TailwindCSS, MongoDB"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 font-bold text-textDark focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all"
                                    />
                                </div>
                            </div>

                            {/* AI Predict Button */}
                            {!editMode && (
                                <div className="mt-6 flex justify-center">
                                    <button
                                        type="button"
                                        onClick={handlePredict}
                                        disabled={isPredicting || !formData.jobId || !formData.freelancerId}
                                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${isPredicting ? 'bg-indigo-50 text-indigo-400' : 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-lg shadow-indigo-200 hover:scale-105 active:scale-95'}`}
                                    >
                                        {isPredicting ? <RefreshCw className="animate-spin" size={14} /> : <Sparkles size={14} />}
                                        {isPredicting ? 'Analyzing with AI...' : 'Suggest Scores with AI'}
                                    </button>
                                </div>
                            )}

                            {/* Modal Footer */}
                            <div className="flex gap-4 mt-10">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-all active:scale-95"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex-2 px-12 py-4 bg-primary text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-95 disabled:opacity-70"
                                >
                                    {isLoading ? 'Processing...' : (editMode ? 'Update Record' : 'Save Recommendation')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecommendationManagement;
