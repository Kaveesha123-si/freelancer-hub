import api from '../../api/axios';

const API_URL = '/messages';

const sendMessage = async (messageData) => {
    console.log("Sending message via api instance:", messageData);
    const response = await api.post(API_URL, messageData);
    console.log("Send message response:", response.data);
    return response.data;
};

const getChatHistory = async (contractId) => {
    console.log("Fetching chat history via api instance for:", contractId);
    const response = await api.get(`${API_URL}/contract/${contractId}`);
    console.log("Chat history response:", response.data);
    return response.data;
};

const deleteMessage = async (messageId, mode = 'everyone') => {
    console.log(`Deleting message (${mode}) via api instance:`, messageId);
    const response = await api.delete(`${API_URL}/${messageId}`, {
        params: { mode }
    });
    return response.data;
};

const getUnreadCount = async (contractId) => {
    const response = await api.get(`${API_URL}/unread-count/${contractId}`);
    return response.data;
};

const markAsRead = async (contractId) => {
    const response = await api.put(`${API_URL}/read/${contractId}`);
    return response.data;
};

const messageService = {
    sendMessage,
    getChatHistory,
    deleteMessage,
    getUnreadCount,
    markAsRead,
};

export default messageService;
