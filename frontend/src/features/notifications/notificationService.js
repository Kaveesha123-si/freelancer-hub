import api from '../../api/axios';
import { isMockUser } from '../../utils/mockUtils';

const getMockNotifications = (role) => {
    const key = `mock_notifications_${role}`;
    const stored = sessionStorage.getItem(key);
    if (stored) return JSON.parse(stored);

    let initial = [];
    if (role === 'ROLE_CLIENT') {
        initial = [
            { id: 'c1', title: 'New Proposal Received', message: 'You have a new proposal for "Modern React Portfolio".', type: 'PROPOSAL_RECEIVED', read: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
            { id: 'c2', title: 'Contract Started', message: 'The contract for "Python Backend" has been started.', type: 'CONTRACT', read: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
            { id: 'c3', title: 'Welcome Client', message: 'Post a job to find top talent!', type: 'SYSTEM', read: false, createdAt: new Date(Date.now() - 172800000).toISOString() }
        ];
    } else if (role === 'ROLE_FREELANCER') {
        initial = [
            { id: 'f1', title: 'Proposal Accepted!', message: 'Your proposal for "eCommerce App" has been accepted.', type: 'PROPOSAL_ACCEPTED', read: false, createdAt: new Date(Date.now() - 7200000).toISOString() },
            { id: 'f2', title: 'Payment Received', message: 'Payment for milestone 1 has been released.', type: 'PAYMENT', read: true, createdAt: new Date(Date.now() - 90000000).toISOString() },
            { id: 'f3', title: 'Welcome Freelancer', message: 'Complete your profile to get more jobs!', type: 'SYSTEM', read: false, createdAt: new Date(Date.now() - 200000000).toISOString() }
        ];
    } else {
        initial = [
            { id: 'a1', title: 'New User Registered', message: 'A new user has joined the platform.', type: 'SYSTEM', read: false, createdAt: new Date().toISOString() }
        ];
    }
    sessionStorage.setItem(key, JSON.stringify(initial));
    return initial;
};

const getNotifications = async (role) => {
    if (isMockUser()) return getMockNotifications(role);
    const response = await api.get('/notifications');
    return response.data;
};

const getUnreadNotifications = async (role) => {
    if (isMockUser()) return getMockNotifications(role).filter(n => !n.read);
    const response = await api.get('/notifications/unread');
    return response.data;
};

const markAsRead = async (id, role) => {
    if (isMockUser()) {
        const key = `mock_notifications_${role}`;
        const notes = getMockNotifications(role);
        const updated = notes.map(n => n.id === id ? { ...n, read: true } : n);
        sessionStorage.setItem(key, JSON.stringify(updated));
        return { id, read: true };
    }
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
};

const markAllAsRead = async (role) => {
    if (isMockUser()) {
        const key = `mock_notifications_${role}`;
        const notes = getMockNotifications(role);
        const updated = notes.map(n => ({ ...n, read: true }));
        sessionStorage.setItem(key, JSON.stringify(updated));
        return true;
    }
    const response = await api.put('/notifications/read-all');
    return response.data;
};

const notificationService = { getNotifications, getUnreadNotifications, markAsRead, markAllAsRead };
export default notificationService;
