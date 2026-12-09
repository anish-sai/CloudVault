
import api from "../../lib/api.js";

// Register a new account
export async function registerUser(userData) {
    const response = await api.post(
        "/auth/register",
        userData
    );

    return response.data;
}

// Login an existing user
export async function loginUser(credentials) {
    const response = await api.post(
        "/auth/login",
        credentials
    );

    return response.data;
}

// Get currently authenticated user
export async function getCurrentUser() {
    const response = await api.get("/auth/me");

    return response.data;
}

// Logout the current user
export async function logoutUser() {
    const response = await api.post("/auth/logout");

    return response.data;
}
