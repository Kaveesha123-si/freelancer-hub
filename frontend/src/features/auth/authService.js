import api from '../../api/axios';

const login = async (userData) => {
    const response = await api.post('/auth/login', {
        username: userData.username,
        password: userData.password,
    });

    if (response.data) {
        localStorage.setItem('user', JSON.stringify(response.data));
        localStorage.setItem('token', response.data.token);
    }

    return response.data;
};

const register = async (userData) => {
    const response = await api.post('/auth/register', {
        firstName: userData.firstName || 'User',
        lastName: userData.lastName || 'User',
        email: userData.email,
        username: userData.username,
        password: userData.password,
        role: userData.role || 'ROLE_CLIENT',
    });

    // We don't save to localStorage yet because email is not verified
    return response.data;
};

const verifyEmail = async ({ username, code }) => {
    const response = await api.post(`/auth/verify`, null, {
        params: { username, code }
    });

    if (response.data) {
        localStorage.setItem('user', JSON.stringify(response.data));
        localStorage.setItem('token', response.data.token);
    }

    return response.data;
};

const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
};

const resendEmailCode = async (username) => {
    await api.post(`/auth/resend`, null, {
        params: { username }
    });
};

const verifyLoginOtp = async ({ username, code }) => {
    const response = await api.post(`/auth/login/verify`, null, {
        params: { username, code }
    });

    if (response.data && response.data.token) {
        localStorage.setItem('user', JSON.stringify(response.data));
        localStorage.setItem('token', response.data.token);
    }

    return response.data;
};

const updateRole = async ({ username, role }) => {
    const response = await api.put(`/auth/update-role`, null, {
        params: { username, role }
    });

    if (response.data && response.data.token) {
        localStorage.setItem('user', JSON.stringify(response.data));
        localStorage.setItem('token', response.data.token);
    }

    return response.data;
};

const updateEmail = async (email) => {
    const response = await api.put('/users/profile/email', { email });
    if (response.data) {
        const user = JSON.parse(localStorage.getItem('user'));
        localStorage.setItem('user', JSON.stringify({ ...user, email: response.data.email }));
    }
    return response.data;
};

const updateUsername = async (username) => {
    const response = await api.put('/users/profile/username', { username });
    if (response.data) {
        const user = JSON.parse(localStorage.getItem('user'));
        localStorage.setItem('user', JSON.stringify({ ...user, username: response.data.username }));
    }
    return response.data;
};

const updatePassword = async (passwordData) => {
    const response = await api.put('/users/profile/password', passwordData);
    return response.data;
};

const updateNotifications = async (settings) => {
    const response = await api.put('/users/profile/notifications', settings);
    if (response.data) {
        const user = JSON.parse(localStorage.getItem('user'));
        localStorage.setItem('user', JSON.stringify({ ...user, notificationSettings: response.data.notificationSettings }));
    }
    return response.data;
};

const updateAvatar = async (imageUrl) => {
    const response = await api.put('/users/profile/avatar', { imageUrl });
    if (response.data) {
        const user = JSON.parse(localStorage.getItem('user'));
        localStorage.setItem('user', JSON.stringify({ ...user, profilePictureUrl: response.data.profilePictureUrl }));
    }
    return response.data;
};

const deleteAccount = async () => {
    const response = await api.delete('/users/profile');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return response.data;
};

const switchRole = async () => {
    const response = await api.put('/users/profile/switch-role');
    if (response.data) {
        localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
};

const authService = {
    login,
    register,
    verifyEmail,
    resendEmailCode,
    verifyLoginOtp,
    updateRole,
    updateEmail,
    updateUsername,
    updatePassword,
    updateNotifications,
    updateAvatar,
    deleteAccount,
    switchRole,
    logout,
};

export default authService;
