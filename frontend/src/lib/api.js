import axios from 'axios';

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || 'https://cloudvault-aoc0.onrender.com/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    timeout: 20000,
});

/**
 * Extracts a human-readable error message from an Axios error,
 * prioritizing backend Zod validation issues and API error messages.
 */
export function extractErrorMessage(
    error,
    fallback = 'Something went wrong. Please try again.'
) {
    if (!error) return fallback;

    if (axios.isCancel(error)) {
        return 'Request cancelled.';
    }

    const data = error.response?.data;

    if (Array.isArray(data?.errors) && data.errors.length > 0) {
        return data.errors.map((issue) => issue.message).join(' • ');
    }

    if (typeof data?.message === 'string' && data.message.trim()) {
        return data.message;
    }

    if (!error.response) {
        return 'Cannot reach the CloudVault server. Check if the backend is running.';
    }

    return error.message || fallback;
}

export default api;
