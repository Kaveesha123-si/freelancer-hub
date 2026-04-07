import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getRecommendations, getJobInsights, reset } from '../../features/ai/aiSlice';
import { fetchJobProposals, directHire, acceptProposal, cancelHire, rejectProposal } from '../../features/proposals/proposalSlice';
import { fetchJobById } from '../../features/jobs/jobSlice';
import { FaUser, FaStar, FaChevronRight, FaFileAlt, FaCheckCircle, FaHandshake } from 'react-icons/fa';
import AIJobInsights from '../../components/ai/AIJobInsights';

const JobRecommendations = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { recommendations, jobInsights, isLoading: aiLoading, isLoadingInsights, isError, message } = useSelector((state) => state.ai || {});
    const { proposals, isLoading: proposalsLoading, isSuccess: proposalSuccess } = useSelector((state) => state.proposals || { proposals: [] });
    const { currentJob } = useSelector((state) => state.jobs || {});

    const isLoading = aiLoading || proposalsLoading;

    useEffect(() => {
        if (id) {
            dispatch(getRecommendations(id));
            dispatch(getJobInsights(id));
            dispatch(fetchJobProposals(id));
            dispatch(fetchJobById(id));
        }
        return () => dispatch(reset());
    }, [id, dispatch]);

    useEffect(() => {
        if (proposalSuccess) {
            dispatch(fetchJobProposals(id));
            dispatch(fetchJobById(id));
        }
    }, [proposalSuccess, id, dispatch]);

    const handleHire = (freelancerId) => {
        dispatch(directHire({ jobId: id, freelancerId }));
    };

    const handleCancelHire = (freelancerId) => {
        dispatch(cancelHire({ jobId: id, freelancerId }));
    };

    const getFreelancerStatus = (freelancerId) => {
        if (!proposals || !Array.isArray(proposals)) return null;
        const proposal = proposals.find(p => p.freelancerId === freelancerId);
        return proposal ? proposal.status : null;
    };

    const [sortBy, setSortBy] = React.useState('best');
    const [filterRating, setFilterRating] = React.useState(0);

    const getRecommendationList = () => {
        let list = [...(recommendations || [])];
        if (filterRating > 0) {
            list = list.filter(item => item.rating >= filterRating);
        }

        // Apply Sorting
        if (sortBy === 'rating') {
            list.sort((a, b) => b.rating - a.rating);
        } else if (sortBy === 'experience') {
            list.sort((a, b) => (b.experienceYears || 0) - (a.experienceYears || 0));
        } else {
            // Best Match (sorting by percentage)
            list.sort((a, b) => b.matchPercentage - a.matchPercentage);
        }

        return list;
    };

    const filteredRecommendations = getRecommendationList();

    // Helper to get the top highlight text
    const getTopHighlight = (sortBy) => {
        if (sortBy === 'rating') return "top rated";
        if (sortBy === 'experience') return "expert veteran";
        return "best match";
    };

    // Debug logging to help identify why the list might be empty
    useEffect(() => {
        console.log("DEBUG: Original Recommendations:", recommendations);
        console.log("DEBUG: Job Insights Data:", jobInsights);
        console.log("DEBUG: Filtered Recommendations:", filteredRecommendations);
        console.log("DEBUG: Current Filter Rating:", filterRating);
        console.log("DEBUG: Current Sort By:", sortBy);
        console.log("DEBUG: Proposal Transparency - Ensuring jobSuccessScore and bid details are accessible for UI rendering.");
    }, [recommendations, jobInsights, filteredRecommendations, filterRating, sortBy]);

    if (isLoading) {
        return (
            <div className="flex flex-col justify-center items-center min-h-[400px] gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                <p className="text-textMuted font-bold animate-pulse">Analyzing candidates and calculating match scores...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-12 text-center">
                <div className="text-6xl mb-6">⚠️</div>
                <h2 className="text-2xl font-bold text-red-600 mb-4">Connection Issue</h2>
                <p className="text-textMuted mb-8">{message || "We couldn't connect to the AI matching service. Please ensure you are logged in and try again."}</p>
                <button onClick={() => window.location.reload()} className="btn-primary px-8 py-3">Retry Connection</button>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            {/* Job Context Header */}
            {currentJob && (
                <div className="bg-surface border border-border rounded-xl p-6 mb-8 shadow-sm">
                    <div className="flex flex-col md:flex-row justify-between items-start mb-4 gap-4">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-primary mb-2 block">Matching recommendations for:</span>
                            <h1 className="text-2xl md:text-3xl font-bold text-textDark">{currentJob.title}</h1>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <button onClick={() => window.history.back()} className="btn-secondary px-6">Back</button>
                            <Link to={`/client/job/${id}/proposals`} className="btn-primary flex items-center gap-2">
                                <FaFileAlt /> View Proposals ({(proposals || []).length})
                            </Link>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4 border-t border-border/50">
                        <div>
                            <p className="text-xs text-textMuted uppercase font-bold mb-1">Category</p>
                            <p className="font-semibold">{currentJob.category || 'General'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-textMuted uppercase font-bold mb-1">Budget</p>
                            <p className="font-semibold text-green-600">${currentJob.budget?.toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-xs text-textMuted uppercase font-bold mb-1">Experience Level</p>
                            <p className="font-semibold">{currentJob.experienceLevel || 'Intermediate'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-textMuted uppercase font-bold mb-1">Required Skills</p>
                            <div className="flex flex-wrap gap-1">
                                {currentJob.requiredSkills?.slice(0, 3).map(s => (
                                    <span key={s} className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">{s}</span>
                                ))}
                                {currentJob.requiredSkills?.length > 3 && <span className="text-[10px] text-textMuted font-bold">+{currentJob.requiredSkills.length - 3} more</span>}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Grid */}

            {/* Filters & Sorting Toolbar */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 bg-surface p-4 rounded-lg border border-border shadow-sm">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <span className="text-sm font-bold text-textMuted uppercase tracking-tighter">Filter by:</span>
                    <select
                        className="bg-white border border-border rounded px-3 py-1.5 text-sm outline-none focus:border-primary flex-grow md:flex-grow-0 cursor-pointer"
                        value={filterRating}
                        onChange={(e) => setFilterRating(Number(e.target.value))}
                    >
                        <option value="0">All Ratings</option>
                        <option value="4.5">4.5+ Stars</option>
                        <option value="4.0">4.0+ Stars</option>
                        <option value="3.5">3.5+ Stars</option>
                        <option value="3.0">3.0+ Stars</option>
                    </select>
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto justify-between">
                    <span className="text-sm font-bold text-textMuted uppercase tracking-tighter">Sort by:</span>
                    <div className="flex bg-gray-100 p-1 rounded-md">
                        <button
                            onClick={() => setSortBy('best')}
                            className={`px-4 py-1.5 text-xs font-bold rounded transition-all ${sortBy === 'best' ? 'bg-white shadow-sm text-primary' : 'text-textMuted hover:text-primary'}`}
                        >
                            Best Match
                        </button>
                        <button
                            onClick={() => setSortBy('rating')}
                            className={`px-4 py-1.5 text-xs font-bold rounded transition-all ${sortBy === 'rating' ? 'bg-white shadow-sm text-primary' : 'text-textMuted hover:text-primary'}`}
                        >
                            Rating
                        </button>
                        <button
                            onClick={() => setSortBy('experience')}
                            className={`px-4 py-1.5 text-xs font-bold rounded transition-all ${sortBy === 'experience' ? 'bg-white shadow-sm text-primary' : 'text-textMuted hover:text-primary'}`}
                        >
                            Experience
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredRecommendations.map((item, index) => {
                    const status = getFreelancerStatus(item.freelancerId);
                    const dynamicRank = index + 1;
                    const isTop = dynamicRank === 1;
                    return (
                        <div
                            key={item.freelancerId || index}
                            className={`glass-card p-6 flex flex-col relative overflow-hidden transition-all duration-300 hover:shadow-2xl ${isTop ? 'ring-2 ring-primary transform lg:scale-105 z-10' : 'hover:border-primary/50'}`}
                        >
                            {/* Score & Rank */}
                            <div className="absolute top-0 right-0 flex items-start">
                                <div className={`flex flex-col items-end`}>
                                    <div className={`text-white px-3 py-1 font-bold rounded-bl-lg ${isTop ? 'bg-primary' : 'bg-[#62646a]'}`}>
                                        #{dynamicRank}
                                    </div>
                                    <div className={`mt-1 mr-2 px-2 py-0.5 rounded text-[9px] font-black uppercase text-white ${item.confidence === 'High' ? 'bg-green-500' : item.confidence === 'Medium' ? 'bg-yellow-500' : 'bg-gray-400'}`}>
                                        {item.confidence || 'Medium'} Confidence
                                    </div>
                                </div>
                            </div>

                            {isTop && (
                                <div className="absolute top-0 left-0 bg-primary text-white text-[10px] font-black tracking-widest px-8 py-1 transform -rotate-45 -translate-x-6 translate-y-1 shadow-md uppercase">
                                    {getTopHighlight(sortBy)}
                                </div>
                            )}

                            {/* Profile Header */}
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-sm group-hover:scale-110 transition-transform bg-slate-100 flex items-center justify-center">
                                    {(item.profilePictureUrl || item.avatar) ? (
                                        <img src={item.profilePictureUrl || item.avatar} alt={item.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="text-primary text-2xl">
                                            <FaUser />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-grow">
                                    <h3 className="text-xl font-bold text-textDark leading-tight">{item.name || "Freelancer Professional"}</h3>
                                    <div className="flex items-center text-yellow-500 gap-1 text-sm">
                                        <FaStar />
                                        <span className="font-bold">{item.rating ? Number(item.rating).toFixed(1) : "N/A"}</span>
                                        <span className="text-textMuted">({item.completedJobs || 0} jobs)</span>
                                    </div>
                                </div>
                            </div>

                            {/* Match Stats Row */}
                            <div className="grid grid-cols-2 gap-3 mb-6 bg-surface p-3 rounded-lg border border-border/40">
                                <div>
                                    <p className="text-[10px] uppercase font-black text-textMuted mb-0.5">Rate</p>
                                    <p className="font-bold text-sm text-textDark">${item.hourlyRate || 25}/hr</p>
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase font-black text-textMuted mb-0.5">Exp.</p>
                                    <p className="font-bold text-sm text-textDark">{item.experienceYears || 2}+ Years</p>
                                </div>
                            </div>

                            {/* Match Score Display */}
                            <div className="mb-6">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-bold text-textMuted uppercase tracking-tighter">Match Score</span>
                                    <span className={`text-xl font-black ${item.matchPercentage >= 85 ? 'text-green-500' : 'text-primary'}`}>
                                        {item.matchPercentage || 0}%
                                    </span>
                                </div>
                                <div className="w-full bg-surface border border-border/50 rounded-full h-2.5 overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-1000 ${item.matchPercentage >= 85 ? 'bg-green-500' : 'bg-primary'}`}
                                        style={{ width: `${item.matchPercentage || 0}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* AI Reasoning - WHY THIS MATCH? */}
                            <div className="mb-6 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                                <h4 className="flex items-center gap-2 text-xs font-black text-blue-700 uppercase mb-3 px-1">
                                    <span className="text-sm">💡</span> AI Reasoning
                                </h4>
                                <ul className="space-y-2">
                                    {(item.reasons || ["Highly compatible candidate based on skill matching."]).map((reason, i) => (
                                        <li key={i} className="flex items-start gap-2 text-xs text-blue-900 leading-snug">
                                            <div className="w-1 h-1 bg-blue-400 rounded-full mt-1.5 shrink-0"></div>
                                            {reason}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Skills Comparison */}
                            <div className="mb-6 flex-grow">
                                <h4 className="text-[10px] font-black text-textMuted uppercase mb-3 flex justify-between">
                                    Skills Analysis
                                    <span className="text-primary">{(item.matchedSkills || []).length} Matched</span>
                                </h4>
                                <div className="flex flex-wrap gap-1.5">
                                    {(item.matchedSkills || []).slice(0, 5).map(skill => (
                                        <span key={skill} className="px-2 py-1 bg-green-50 text-green-700 border border-green-200 rounded text-[10px] font-bold flex items-center gap-1">
                                            <FaCheckCircle className="text-[8px]" /> {skill}
                                        </span>
                                    ))}
                                    {(item.missingSkills || []).slice(0, 2).map(skill => (
                                        <span key={skill} className="px-2 py-1 bg-gray-50 text-gray-400 border border-gray-200 rounded text-[10px] font-bold italic">
                                            {skill}
                                        </span>
                                    ))}
                                    {((item.matchedSkills?.length || 0) + (item.missingSkills?.length || 0)) > 7 && (
                                        <span className="text-[10px] text-textMuted font-bold px-1">+More</span>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col gap-2 mt-auto pt-4 border-t border-border/50">
                                <Link
                                    to={`/reviews/user/${item.freelancerId}`}
                                    className="w-full bg-white border border-border text-textDark hover:bg-gray-50 font-bold py-2.5 rounded flex items-center justify-center gap-2 transition-all text-sm mb-2"
                                >
                                    View Full Profile <FaChevronRight className="text-[10px]" />
                                </Link>

                                {currentJob?.status === 'OPEN' && status !== 'ACCEPTED' && (
                                    <div className="flex flex-col gap-2">
                                        <button
                                            onClick={() => handleHire(item.freelancerId)}
                                            className="w-full btn-primary flex items-center justify-center gap-2 py-2.5 text-sm"
                                        >
                                            <FaHandshake /> {status === 'PENDING' ? 'Accept Proposal' : 'Hire Now'}
                                        </button>
                                        {status === 'PENDING' && (
                                            <button
                                                onClick={() => dispatch(rejectProposal(proposals.find(p => p.freelancerId === item.freelancerId)?.id))}
                                                className="w-full bg-gray-100 text-gray-600 hover:bg-gray-200 font-bold py-2 rounded transition-colors text-sm"
                                            >
                                                Reject
                                            </button>
                                        )}
                                    </div>
                                )}

                                {status === 'ACCEPTED' && (
                                    <div className="flex flex-col gap-2">
                                        <div className="w-full bg-green-500 text-white font-bold py-2.5 rounded flex items-center justify-center gap-2 shadow-sm text-sm">
                                            <FaCheckCircle /> Currently Hired
                                        </div>
                                        <button
                                            onClick={() => handleCancelHire(item.freelancerId)}
                                            className="w-full bg-red-600 text-white hover:bg-red-700 font-bold py-2 rounded flex items-center justify-center gap-2 shadow-sm transition-colors text-sm"
                                        >
                                            Cancel Hire
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {filteredRecommendations.length === 0 && !isLoading && !isError && (
                <div className="text-center py-24 glass-panel bg-surface shadow-inner border border-border">
                    <div className="text-5xl mb-4">🔍</div>
                    <h2 className="text-xl text-textDark font-bold mb-2">No matching freelancers found</h2>
                    <p className="text-textMuted px-4 max-w-md mx-auto">Try lowering your rating filter or checking back later as new experts join our platform.</p>
                    <button
                        onClick={() => { setFilterRating(0); setSortBy('best'); }}
                        className="mt-6 bg-primary/10 text-primary px-6 py-2 rounded-full font-bold hover:bg-primary/20 transition-all border border-primary/20"
                    >
                        Reset All Filters
                    </button>
                </div>
            )}
        </div>
    );
};

export default JobRecommendations;
