export const isMockUser = () => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return false;

    try {
        const user = JSON.parse(userStr);
        if (!user || !user.email) return false;

        const email = user.email.toLowerCase();
        const mockKeywords = [
            'test.mock', 'mockuser', 'demo.internal'
        ];

        return mockKeywords.some(kw => email.includes(kw));
    } catch (e) {
        return false;
    }
};
