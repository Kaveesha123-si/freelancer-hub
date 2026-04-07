import api from '../../api/axios';

const createRecommendation = async (recommendationData) => {
    const response = await api.post('/recommendations', recommendationData);
    return response.data;
};

const getRecommendations = async () => {
    const response = await api.get('/recommendations');
    return response.data;
};

const getRecommendationById = async (id) => {
    const response = await api.get(`/recommendations/${id}`);
    return response.data;
};

const updateRecommendation = async (id, recommendationData) => {
    const response = await api.put(`/recommendations/${id}`, recommendationData);
    return response.data;
};

const deleteRecommendation = async (id) => {
    const response = await api.delete(`/recommendations/${id}`);
    return response.data;
};

const recommendationService = {
    createRecommendation,
    getRecommendations,
    getRecommendationById,
    updateRecommendation,
    deleteRecommendation,
};

export default recommendationService;
