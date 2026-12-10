import api from '../../lib/api.js';

export const authApi = {
    async register({ name, email, password }) {
        const { data } = await api.post('/auth/register', { name, email, password });
        return data;
    },

    async verifyEmail({ email, otp }) {
        const { data } = await api.post('/auth/verify-email', { email, otp });
        return data;
    },

    async resendOtp({ email }) {
        const { data } = await api.post('/auth/resend-otp', { email });
        return data;
    },

    async login({ email, password }) {
        const { data } = await api.post('/auth/login', { email, password });
        return data;
    },

    async getMe() {
        const { data } = await api.get('/auth/me');
        return data;
    },

    async logout() {
        const { data } = await api.post('/auth/logout');
        return data;
    },
};
