import api from '../../api/axios';
import { isMockUser } from '../../utils/mockUtils';

let ALL_MOCK_REVIEWS = [
    { id: 'r1', reviewerName: 'Alice W.', rating: 5, reviewText: 'Exceptional work! The React portfolio was exactly what I wanted. Fast and communicative.', sentimentLabel: 'POSITIVE', createdAt: new Date(Date.now() - 604800000).toISOString(), verified: true },
    { id: 'r2', reviewerName: 'Bob D.', rating: 4, reviewText: 'Good quality work, though delivery was a day later than expected. Still highly recommend.', sentimentLabel: 'POSITIVE', createdAt: new Date(Date.now() - 1209600000).toISOString(), verified: true },
    { id: 'r3', reviewerName: 'Charlie K.', rating: 5, reviewText: 'Amazing designer. Very creative!', sentimentLabel: 'POSITIVE', createdAt: new Date(Date.now() - 1814400000).toISOString(), verified: true }
];

const calculateMockSentiment = (text) => {
    const lowerText = (text || '').toLowerCase();
    const negativeKeywords = ['bad', 'late', 'poor', 'slow', 'worst', 'delay', 'fail', 'terrible', 'horrible'];
    const neutralKeywords = ['okay', 'average', 'fine', 'normal', 'satisfactory', 'standard'];

    if (negativeKeywords.some(kw => lowerText.includes(kw))) return 'NEGATIVE';
    if (neutralKeywords.some(kw => lowerText.includes(kw))) return 'NEUTRAL';
    return 'POSITIVE';
};

const submitReview = async (reviewData) => {
    if (isMockUser()) {
        await new Promise(resolve => setTimeout(resolve, 800));
        const sentiment = calculateMockSentiment(reviewData.reviewText);

        // AUTO-FIX: Cap ratings if sentiment is negative
        const adjustedRating = sentiment === 'NEGATIVE' ? Math.min(reviewData.rating, 2) : reviewData.rating;

        const newReview = {
            ...reviewData,
            rating: adjustedRating,
            id: 'mock-' + Math.random().toString(36).substr(2, 9),
            reviewerId: reviewData.reviewerId || 'mock-id-current', // Use passed ID or fallback
            reviewerName: 'You (Demo User)',
            sentimentLabel: sentiment,
            createdAt: new Date().toISOString(),
            verified: !!reviewData.contractId
        };
        ALL_MOCK_REVIEWS.unshift(newReview);
        return newReview;
    }
    const response = await api.post('/reviews', reviewData);
    return response.data;
};

const getUserReviews = async (revieweeId, sentiment = 'all', sort = 'latest') => {
    if (isMockUser()) {
        // Filter
        let filteredReviews = [...ALL_MOCK_REVIEWS];
        if (sentiment && sentiment !== 'all') {
            filteredReviews = ALL_MOCK_REVIEWS.filter(r => (r.sentimentLabel || r.sentiment) === sentiment);
        }

        // Sort
        if (sort === 'highest') {
            filteredReviews.sort((a, b) => b.rating - a.rating);
        } else if (sort === 'lowest') {
            filteredReviews.sort((a, b) => a.rating - b.rating);
        } else {
            // default latest
            filteredReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        const dynamicStats = ALL_MOCK_REVIEWS.reduce((acc, r) => {
            const label = r.sentimentLabel || r.sentiment;
            acc[label]++;
            acc.total++;
            return acc;
        }, { POSITIVE: 0, NEUTRAL: 0, NEGATIVE: 0, total: 0 });

        // Seed with baseline if empty (to avoid division by zero)
        if (dynamicStats.total === 0) {
            dynamicStats.POSITIVE = 2; dynamicStats.NEUTRAL = 1; dynamicStats.total = 3;
        }

        return {
            reviews: filteredReviews,
            stats: {
                averageRating: 4.8,
                totalReviews: dynamicStats.total,
                aiSummary: "Kaveesha is consistently professional, delivering high-quality React components ahead of schedule. Clients praise their communication and attention to detail.",
                keywordHighlights: ['React', 'Communicative', 'Fast Delivery', 'High Performer'],
                sentimentPercentages: {
                    POSITIVE: (dynamicStats.POSITIVE / dynamicStats.total) * 100,
                    NEUTRAL: (dynamicStats.NEUTRAL / dynamicStats.total) * 100,
                    NEGATIVE: (dynamicStats.NEGATIVE / dynamicStats.total) * 100
                },
                sentimentDistribution: {
                    POSITIVE: dynamicStats.POSITIVE,
                    NEUTRAL: dynamicStats.NEUTRAL,
                    NEGATIVE: dynamicStats.NEGATIVE
                },
                ratingBreakdown: { 5: dynamicStats.POSITIVE, 4: dynamicStats.NEUTRAL, 3: dynamicStats.NEGATIVE, 2: 0, 1: 0 },
                communicationRating: 4.9,
                qualityOfWorkRating: 4.8,
                deliveryTimeRating: 4.7,
                valueForMoneyRating: 4.9
            }
        };
    }
    const response = await api.get(`/reviews/user/${revieweeId}?sentiment=${sentiment}&sort=${sort}`);
    return response.data;
};

const analyzePreview = async (text) => {
    if (isMockUser()) return {
        label: calculateMockSentiment(text),
        score: 0.85,
        highlights: ['great', 'fast', 'recommend']
    };
    const response = await api.post('/reviews/analyze-preview', { text });
    return response.data;
};

const deleteReview = async (id) => {
    if (isMockUser()) {
        await new Promise(resolve => setTimeout(resolve, 500));
        ALL_MOCK_REVIEWS = ALL_MOCK_REVIEWS.filter(r => r.id !== id);
        return { success: true };
    }
    const response = await api.delete(`/reviews/${id}`);
    return response.data;
};

const syncSentiments = async () => {
    const response = await api.post('/reviews/sync');
    return response.data;
};

const reviewService = {
    submitReview,
    getUserReviews,
    analyzePreview,
    syncSentiments,
    deleteReview,
};

export default reviewService;
