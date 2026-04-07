import api from '../../api/axios';

const getUserProfile = async () => {
    const response = await api.get('/users/me');
    return response.data;
};

const updateEmail = async (email) => {
    const response = await api.put('/users/profile/email', { email });
    return response.data;
};

const updateUsername = async (username) => {
    const response = await api.put('/users/profile/username', { username });
    return response.data;
};

const updatePassword = async (passwordData) => {
    const response = await api.put('/users/profile/password', passwordData);
    return response.data;
};

const updateNotifications = async (settings) => {
    const response = await api.put('/users/profile/notifications', settings);
    return response.data;
};

const switchRole = async () => {
    const response = await api.put('/users/profile/switch-role');
    return response.data;
};

const userService = {
    getUserProfile,
    updateEmail,
    updateUsername,
    updatePassword,
    updateNotifications,
    deleteAccount,
    switchRole
};

export default userService;
