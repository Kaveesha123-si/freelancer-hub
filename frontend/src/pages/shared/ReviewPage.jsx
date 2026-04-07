import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getUserReviews, submitReview, reset, deleteReview } from '../../features/reviews/reviewSlice';
import reviewService from '../../features/reviews/reviewService';
import {
    FaUser, FaStar, FaQuoteLeft, FaInfoCircle, FaCheckCircle,
    FaExclamationCircle, FaMinusCircle, FaFilter, FaSortAmountDown,
    FaRobot, FaTag, FaThumbsUp, FaFlag, FaShareAlt,
    FaComments, FaBriefcase, FaClock, FaDollarSign, FaTrash
} from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';
import SentimentDonutChart from '../../components/reviews/SentimentDonutChart';

const ReviewPage = () => {
    const { revieweeId } = useParams();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { reviews, stats, isLoading, isSuccess, isError, message } = useSelector((state) => state.reviews);

    const [rating, setRating] = useState(5);
    const [commRating, setCommRating] = useState(5);
    const [qualityRating, setQualityRating] = useState(5);
    const [deliveryRating, setDeliveryRating] = useState(5);
    const [valueRating, setValueRating] = useState(5);

    const [reviewText, setReviewText] = useState('');
    const [contractId, setContractId] = useState('');
    const [sentimentFilter, setSentimentFilter] = useState('all');
    const [sortBy, setSortBy] = useState('latest');
    const [showSubmitSuccess, setShowSubmitSuccess] = useState(false);
    const [previewSentiment, setPreviewSentiment] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);

    useEffect(() => {
        dispatch(getUserReviews({ revieweeId, sentiment: sentimentFilter, sort: sortBy }));
    }, [revieweeId, sentimentFilter, sortBy, dispatch]);

    useEffect(() => {
        if (isSuccess && !isLoading) {
            setShowSubmitSuccess(true);
            setRating(5);
            setCommRating(5);
            setQualityRating(5);
            setDeliveryRating(5);
            setValueRating(5);
            setReviewText('');
            setPreviewSentiment(null);

            // RESET the success state immediately to prevent infinite loops
            dispatch(reset());

            // Refresh stats and list
            dispatch(getUserReviews({ revieweeId, sentiment: sentimentFilter, sort: sortBy }));

            setTimeout(() => {
                setShowSubmitSuccess(false);
            }, 5000);
        }

        if (isError && message) {
            alert("Error: " + message);
            dispatch(reset());
        }
    }, [isSuccess, isError, message, isLoading, revieweeId, sentimentFilter, sortBy, dispatch]);

    // Real-time sentiment analysis (debounced)
    useEffect(() => {
        if (reviewText.length < 10) {
            setPreviewSentiment(null);
            return;
        }

        const timeoutId = setTimeout(async () => {
            setIsAnalyzing(true);
            try {
                // Call the service directly for preview to avoid cluttering Redux
                const result = await reviewService.analyzePreview(reviewText);
                setPreviewSentiment(result.label || result.sentiment);

                // AUTO-SUGGEST low ratings for negative sentiment
                if (result.label === 'NEGATIVE') {
                    setCommRating(1);
                    setQualityRating(1);
                    setDeliveryRating(1);
                    setValueRating(1);
                }
            } catch (err) {
                console.error("Preview analysis failed", err);
            } finally {
                setIsAnalyzing(false);
            }
        }, 1000);

        return () => clearTimeout(timeoutId);
    }, [reviewText]);

    const handleSync = async () => {
        setIsSyncing(true);
        try {
            await reviewService.syncSentiments();
            dispatch(getUserReviews({ revieweeId, sentiment: sentimentFilter, sort: sortBy }));
            alert("All sentiments recalibrated successfully!");
        } catch (err) {
            console.error("Sync failed", err);
            alert("Sync failed. Make sure the AI service is running.");
        } finally {
            setIsSyncing(false);
        }
    };

    const handleDelete = (id) => {
        if (!id) {
            console.error("No review ID provided for deletion");
            alert("Error: Missing review ID. Try recalibrating the AI first.");
            return;
        }
        if (window.confirm("Are you sure you want to delete this feedback? This action cannot be undone.")) {
            dispatch(deleteReview(id)).unwrap().then(() => {
                // Refresh list and stats
                dispatch(getUserReviews({ revieweeId, sentiment: sentimentFilter, sort: sortBy }));
                alert("Feedback deleted successfully!");
            }).catch((err) => {
                console.error("Delete failed:", err);
                alert("Failed to delete feedback: " + err);
            });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (commRating === 0 || qualityRating === 0 || deliveryRating === 0 || valueRating === 0) {
            alert("Please provide a rating for all categories.");
            return;
        }
        if (reviewText.length < 10) {
            alert("Feedback must be at least 10 characters long.");
            return;
        }

        // Calculate overall rating as average of categories if not explicitly set
        let finalRating = Math.round((commRating + qualityRating + deliveryRating + valueRating) / 4);

        // FINAL GUARD: If AI detected negative sentiment but ratings are high, cap them
        if (previewSentiment === 'NEGATIVE' && finalRating > 2) {
            finalRating = 2;
        }

        dispatch(submitReview({
            revieweeId,
            reviewerId: user?.id,
            rating: finalRating,
            communicationRating: commRating,
            qualityOfWorkRating: qualityRating,
            deliveryTimeRating: deliveryRating,
            valueForMoneyRating: valueRating,
            reviewText,
            contractId: contractId || null
        }));
    };

    const getSentimentBadge = (label) => {
        switch (label) {
            case 'POSITIVE':
                return <span className="flex items-center gap-1.5 text-[10px] font-black text-green-700 bg-green-100 border border-green-200 px-3 py-1 rounded-full uppercase tracking-tighter shadow-sm"><FaCheckCircle className="text-[12px]" /> Positive Sentiment</span>;
            case 'NEGATIVE':
                return <span className="flex items-center gap-1.5 text-[10px] font-black text-red-700 bg-red-100 border border-red-200 px-3 py-1 rounded-full uppercase tracking-tighter shadow-sm"><FaExclamationCircle className="text-[12px]" /> Negative Sentiment</span>;
            case 'NEUTRAL':
                return <span className="flex items-center gap-1.5 text-[10px] font-black text-yellow-700 bg-yellow-100 border border-yellow-200 px-3 py-1 rounded-full uppercase tracking-tighter shadow-sm"><FaMinusCircle className="text-[12px]" /> Neutral Sentiment</span>;
            default: return null;
        }
    };

    const getReviewerAtribution = (review) => {
        const role = review.reviewerRole === 'ROLE_CLIENT' ? 'Client' : 'Freelancer';
        return `By ${role}: ${review.reviewerName || 'Anonymous'}`;
    };

    const StarRating = ({ value, size = "sm" }) => (
        <div className="flex gap-0.5 text-yellow-500">
            {[...Array(5)].map((_, i) => {
                const isFull = i + 1 <= Math.floor(value);
                const isHalf = !isFull && (i < value);
                return (
                    <FaStar
                        key={i}
                        className={`${size === 'lg' ? 'text-2xl' : size === 'xl' ? 'text-4xl' : 'text-sm'} ${isFull ? 'fill-current' : isHalf ? 'opacity-70' : 'text-gray-200'}`}
                    />
                );
            })}
        </div>
    );

    const RatingCategoryInput = ({ label, value, onChange, icon: Icon }) => (
        <div className="space-y-2">
            <div className="flex items-center gap-2 mb-1">
                <Icon className="text-primary text-xs" />
                <span className="text-[10px] font-black text-textMuted uppercase tracking-widest">{label}</span>
            </div>
            <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                    <button
                        key={s}
                        type="button"
                        onClick={() => onChange(s)}
                        className={`text-lg transition-all ${value >= s ? 'text-yellow-400 drop-shadow-sm' : 'text-gray-200'}`}
                    >
                        <FaStar />
                    </button>
                ))}
            </div>
        </div>
    );

    const MetricBar = ({ label, value, icon: Icon }) => (
        <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] font-black text-textMuted uppercase tracking-tighter px-0.5">
                <span className="flex items-center gap-1.5"><Icon className="text-primary" /> {label}</span>
                <span className="text-textDark font-black">{value.toFixed(1)}</span>
            </div>
            <div className="w-full bg-surface h-1.5 rounded-full overflow-hidden border border-border/30">
                <div
                    className="h-full bg-primary rounded-full transition-all duration-1000"
                    style={{ width: `${(value / 5) * 100}%` }}
                ></div>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 min-h-screen bg-[#fcfcfd]">
            {/* Header / Summary Section */}
            <div className="mb-10">
                <div className="flex flex-col md:flex-row justify-between items-end mb-6 gap-6">
                    <div>
                        <h1 className="text-4xl font-black text-textDark mb-1 tracking-tight">Review Portfolio</h1>
                        <p className="text-textMuted font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                            <span className="w-6 h-px bg-primary"></span> Deep Analysis & Sentiment Intelligence
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => window.history.back()} className="btn-secondary px-6 py-2.5 text-xs font-black uppercase">Back</button>
                        <button className="btn-primary px-6 py-2.5 text-xs font-black uppercase flex items-center gap-2">
                            <FaShareAlt /> Share Profile
                        </button>
                    </div>
                </div>

                {/* AI Summary Banner */}
                {stats && (
                    <div className="bg-gradient-to-r from-[#1a1c1e] to-[#2d3436] rounded-2xl p-6 mb-8 text-white relative overflow-hidden shadow-2xl border border-white/10">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
                        <div className="relative z-10 flex flex-col lg:flex-row gap-8 items-center text-center lg:text-left">
                            <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/20">
                                <FaRobot className="text-4xl text-primary animate-pulse" />
                            </div>
                            <div className="flex-grow">
                                <div className="flex items-center gap-3 mb-1 justify-center lg:justify-start">
                                    <span className="bg-primary text-white text-[10px] font-black px-2 py-0.5 rounded tracking-tighter uppercase">AI Pulse</span>
                                    <h3 className="text-lg font-bold tracking-tight uppercase tracking-widest">Sentiment Intelligence</h3>
                                </div>
                                <p className="text-gray-300 max-w-2xl text-base leading-snug italic font-medium mb-4">
                                    "{stats.aiSummary}"
                                </p>
                                <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                                    {stats.keywordHighlights?.map(kw => (
                                        <span key={kw} className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter items-center gap-1.5 flex cursor-default hover:bg-white/10 transition-colors">
                                            <FaTag className="text-[8px] text-primary" /> {kw}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div className="lg:border-l lg:border-white/10 lg:pl-10 grid grid-cols-2 gap-x-8 gap-y-2 shrink-0">
                                <div>
                                    <p className="text-[10px] text-white/50 uppercase font-black mb-1">Satisfaction</p>
                                    <p className="text-2xl font-black text-primary">{Math.round(stats.sentimentPercentages?.POSITIVE || 0)}%</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-white/50 uppercase font-black mb-1">Consistency</p>
                                    <p className="text-2xl font-black text-white">Stable</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Main Dashboard Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
                    {/* Overall Rating Section */}
                    <div className="lg:col-span-3 glass-card p-6 flex flex-col items-center">
                        <p className="text-[10px] font-black text-textMuted uppercase tracking-widest mb-4">Quality Score</p>
                        <div className="text-6xl font-black text-textDark mb-2 leading-none">{(stats?.averageRating || 0).toFixed(1)}</div>
                        <StarRating value={stats?.averageRating || 0} size="lg" />
                        <p className="text-[10px] font-bold text-textMuted mt-4 uppercase tracking-tighter">Verified across {stats?.totalReviews || 0} contracts</p>

                        <div className="w-full mt-6 space-y-2.5">
                            {[5, 4, 3, 2, 1].map(stars => {
                                const count = stats?.ratingBreakdown?.[stars] || 0;
                                const perc = stats?.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
                                return (
                                    <div key={stars} className="flex items-center gap-2">
                                        <span className="text-[10px] font-black text-textDark w-10 flex items-center gap-1 shrink-0">{stars} <FaStar className="text-[8px] text-yellow-500" /></span>
                                        <div className="flex-grow bg-surface h-1.5 rounded-full overflow-hidden border border-border/30">
                                            <div className="bg-yellow-400 h-full rounded-full transition-all duration-1000" style={{ width: `${perc}%` }}></div>
                                        </div>
                                        <span className="text-[10px] font-black text-textMuted w-6 text-right shrink-0">{count}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Service Metrics Breakdown (NEW CATEGORIES) */}
                    <div className="lg:col-span-3 glass-card p-6 flex flex-col">
                        <p className="text-[10px] font-black text-textMuted uppercase tracking-widest mb-6 text-center">Service Breakdown</p>
                        <div className="space-y-4 flex-grow">
                            <MetricBar label="Communication" value={stats?.communicationRating || 0} icon={FaComments} />
                            <MetricBar label="Quality of Work" value={stats?.qualityOfWorkRating || 0} icon={FaBriefcase} />
                            <MetricBar label="Delivery Time" value={stats?.deliveryTimeRating || 0} icon={FaClock} />
                            <MetricBar label="Value for Money" value={stats?.valueForMoneyRating || 0} icon={FaDollarSign} />
                        </div>
                        <div className="mt-6 pt-4 border-t border-border/50 text-center">
                            <p className={`text-[10px] font-black uppercase tracking-tighter ${!stats || stats.averageRating >= 4.5 ? 'text-primary' :
                                stats.averageRating >= 3.5 ? 'text-blue-600' :
                                    stats.averageRating >= 2.5 ? 'text-yellow-600' : 'text-red-600'
                                }`}>
                                {!stats || stats.averageRating >= 4.5 ? 'Highly Recommended' :
                                    stats.averageRating >= 3.5 ? 'Good Performance' :
                                        stats.averageRating >= 2.5 ? 'Mixed Reviews' : 'Caution Recommended'}
                            </p>
                        </div>
                    </div>

                    {/* Sentiment Analysis Chart */}
                    <div className="lg:col-span-3 glass-card p-6 flex flex-col items-center relative">
                        <p className="text-[10px] font-black text-textMuted uppercase tracking-widest mb-6">Sentiment Spectrum</p>
                        <SentimentDonutChart stats={stats} />

                        <button
                            onClick={handleSync}
                            disabled={isSyncing}
                            className="mt-4 text-[8px] font-black text-primary border border-primary/30 px-3 py-1 rounded-full uppercase hover:bg-primary/10 transition-colors flex items-center gap-1.5"
                            title="Re-analyze all previous reviews with improved AI"
                        >
                            <FaRobot className={isSyncing ? 'animate-spin' : ''} />
                            {isSyncing ? 'Syncing...' : 'Recalibrate AI'}
                        </button>
                    </div>

                    {/* Review Submission Form */}
                    <div className="lg:col-span-3 glass-card p-6 border-2 border-primary/20 bg-primary/5">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-black uppercase tracking-widest text-textDark">Leave Feedback</h3>
                            {showSubmitSuccess && (
                                <div className="bg-green-600 text-white text-[8px] font-black px-2 py-1 rounded-full animate-bounce">
                                    POSTED!
                                </div>
                            )}
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Grid of Mini Ratings */}
                            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                                <RatingCategoryInput label="Comm" value={commRating} onChange={setCommRating} icon={FaComments} />
                                <RatingCategoryInput label="Quality" value={qualityRating} onChange={setQualityRating} icon={FaBriefcase} />
                                <RatingCategoryInput label="Delivery" value={deliveryRating} onChange={setDeliveryRating} icon={FaClock} />
                                <RatingCategoryInput label="Value" value={valueRating} onChange={setValueRating} icon={FaDollarSign} />
                            </div>

                            <div className="pt-2">
                                <div className="flex justify-between items-center mb-1.5">
                                    <label className="block text-[10px] font-black text-textMuted uppercase">Your Narrative</label>
                                    {previewSentiment && (
                                        <span className={`text-[8px] font-black uppercase flex items-center gap-1 ${previewSentiment === 'POSITIVE' ? 'text-green-600' :
                                            previewSentiment === 'NEGATIVE' ? 'text-red-600' : 'text-yellow-600'
                                            }`}>
                                            <FaRobot className={isAnalyzing ? 'animate-spin' : ''} /> AI Detection: {previewSentiment}
                                        </span>
                                    )}
                                </div>
                                <textarea
                                    className="w-full bg-white border border-border px-3 py-2 rounded-lg text-xs outline-none focus:border-primary min-h-[60px] resize-none font-medium leading-relaxed"
                                    placeholder="Briefly describe your experience..."
                                    required
                                    value={reviewText}
                                    onChange={(e) => setReviewText(e.target.value)}
                                ></textarea>

                                {previewSentiment === 'NEGATIVE' && (commRating >= 4 || qualityRating >= 4) && (
                                    <p className="mt-2 text-[8px] font-black text-white bg-red-600 p-2 rounded border-2 border-red-400 uppercase tracking-tighter animate-pulse shadow-lg flex items-center gap-2">
                                        <FaExclamationCircle className="text-sm" />
                                        Conflict Detected: Negative text but high stars. Please match ratings to sentiment!
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full btn-primary py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:translate-y-[-1px] transition-transform"
                            >
                                {isLoading ? 'Analyzing...' : 'Post Analytics'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Filters & Sorting */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8 pb-4 border-b border-border/50">
                    <div className="flex items-center gap-4 overflow-x-auto pb-2 w-full md:w-auto">
                        <span className="text-[9px] font-black text-textMuted uppercase tracking-widest flex items-center gap-1.5 shrink-0">
                            <FaFilter /> Filter:
                        </span>
                        <div className="flex bg-surface p-1 rounded-lg border border-border/50 shrink-0">
                            {['all', 'POSITIVE', 'NEUTRAL', 'NEGATIVE'].map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setSentimentFilter(tab)}
                                    className={`px-4 py-1.5 rounded-md text-[9px] font-black uppercase transition-all ${sentimentFilter === tab ? 'bg-white shadow-sm text-primary' : 'text-textMuted hover:text-textDark'}`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                        <span className="text-[9px] font-black text-textMuted uppercase tracking-widest flex items-center gap-1.5">
                            <FaSortAmountDown /> Sort:
                        </span>
                        <select
                            className="bg-white border border-border rounded-lg px-4 py-2 text-[10px] font-black uppercase outline-none cursor-pointer hover:border-primary transition-colors"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="latest">Latest</option>
                            <option value="highest">Highest Rating</option>
                            <option value="lowest">Critical</option>
                        </select>
                    </div>
                </div>

                {/* Reviews List */}
                <div className="space-y-6">
                    {reviews.map((review) => (
                        <div key={review.id} className="relative group">
                            <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-full ${review.sentimentLabel === 'POSITIVE' ? 'bg-green-500' : review.sentimentLabel === 'NEGATIVE' ? 'bg-red-500' : 'bg-yellow-500'}`}></div>

                            <div className="glass-card p-6 md:p-8 hover:shadow-xl transition-all duration-300 bg-white ml-2">
                                <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-surface rounded-xl flex items-center justify-center text-primary text-xl border border-border/50 shadow-inner">
                                            <FaUser />
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-black text-textDark mb-0.5">{review.reviewerName || 'Anonymous User'}</h4>
                                            <p className="text-[10px] font-black text-primary uppercase tracking-tighter flex items-center gap-2">
                                                {getReviewerAtribution(review)}
                                                {review.verified && (
                                                    <span className="bg-blue-50 text-blue-600 text-[8px] px-2 py-0.5 rounded-full border border-blue-100 flex items-center gap-1 font-black">
                                                        <FaCheckCircle /> Verified Result
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-2 shrink-0">
                                        <div className="flex items-center gap-3">
                                            <StarRating value={review.rating} />
                                            {getSentimentBadge(review.sentimentLabel)}
                                        </div>
                                        <span className="text-[8px] font-black text-textMuted uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded border border-border/30">
                                            {review.createdAt ? formatDistanceToNow(new Date(review.createdAt)) : 'just now'} ago
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-surface/30 p-5 rounded-xl border border-border/20 mb-6 relative">
                                    <FaQuoteLeft className="absolute -top-3 -left-1 text-2xl text-primary/10" />
                                    <p className="text-base text-textDark leading-relaxed font-medium italic">
                                        "{review.reviewText}"
                                    </p>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-border/50">
                                    <div className="flex items-center gap-4">
                                        <button className="flex items-center gap-1.5 text-[9px] font-black text-textMuted hover:text-primary transition-colors uppercase tracking-widest">
                                            <FaThumbsUp /> Helpful
                                        </button>
                                        <button className="flex items-center gap-1.5 text-[9px] font-black text-textMuted hover:text-red-500 transition-colors uppercase tracking-widest">
                                            <FaFlag /> Report
                                        </button>

                                        {user && (user.id === review.reviewerId || user.role === 'ROLE_ADMIN') && (
                                            <button
                                                onClick={() => handleDelete(review.id || review._id)}
                                                className="flex items-center gap-1.5 text-[9px] font-black text-red-500 hover:text-red-700 transition-colors uppercase tracking-widest"
                                            >
                                                <FaTrash /> Delete
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        {/* Show mini-metrics if available in the review object (optional) */}
                                        {review.contractId && (
                                            <span className="text-[8px] text-textMuted font-black uppercase bg-surface px-3 py-1 rounded-full border border-border/50 tracking-tighter">
                                                Project: {review.contractId}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {reviews.length === 0 && (
                        <div className="py-20 text-center glass-card bg-surface/50 border-dashed border-2 border-border/50">
                            <div className="text-4xl mb-4">✨</div>
                            <h2 className="text-2xl font-black text-textDark mb-2 uppercase tracking-tight">No feedback data recorded</h2>
                            <p className="text-[10px] font-black text-textMuted uppercase tracking-widest max-w-xs mx-auto mb-6">
                                Start a contract and share your experience with this professional.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ReviewPage;
