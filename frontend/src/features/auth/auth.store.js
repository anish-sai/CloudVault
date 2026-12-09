
import { create } from "zustand";

import {
    registerUser,
    loginUser,
    getCurrentUser,
    logoutUser,
} from "./auth.api.js";

export const useAuthStore = create((set) => ({
    // Logged-in user
    user: null,

    // Whether session restoration is running
    loading: true,

    // Whether initial session check has finished
    initialized: false,

    // Register account
    async register(userData) {
        return await registerUser(userData);
    },

    // Login account
    async login(credentials) {
        const data = await loginUser(credentials);

        set({
            user: data.user,
        });

        return data;
    },

    // Restore session after page refresh
    async restoreSession() {
        try {
            const data = await getCurrentUser();

            set({
                user: data.user,
            });
        } catch (error) {
            set({
                user: null,
            });
        } finally {
            set({
                loading: false,
                initialized: true,
            });
        }
    },

    // Logout account
    async logout() {
        try {
            await logoutUser();
        } finally {
            // Clear frontend state even if logout request fails
            set({
                user: null,
            });
        }
    },
}));
