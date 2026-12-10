import { create } from 'zustand';
import { authApi } from './auth.api.js';

export const useAuthStore = create((set) => ({
    user: null,
    loading: true,

    async restore() {
        try {
            const data = await authApi.getMe();
            set({ user: data.user });
        } catch {
            set({ user: null });
        } finally {
            set({ loading: false });
        }
    },

    async signup(form) {
        const data = await authApi.register(form);
        if (!data.requiresVerification && data.user) {
            set({ user: data.user });
        }
        return data;
    },

    async verifyEmail({ email, otp }) {
        const data = await authApi.verifyEmail({ email, otp });
        if (data.user) {
            set({ user: data.user });
        }
        return data;
    },

    async resendOtp(email) {
        return authApi.resendOtp({ email });
    },

    async login(form) {
        const data = await authApi.login(form);
        set({ user: data.user });
        return data;
    },

    async logout() {
        try {
            await authApi.logout();
        } finally {
            set({ user: null });
        }
    },

    clearUser() {
        set({ user: null });
    },
}));
