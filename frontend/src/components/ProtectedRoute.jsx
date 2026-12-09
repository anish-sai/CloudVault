
import { Navigate, Outlet } from "react-router-dom";

import { useAuthStore } from "../features/auth/auth.store";

export default function ProtectedRoute() {
    const user = useAuthStore((state) => state.user);
    const loading = useAuthStore((state) => state.loading);

    // Wait until session restoration finishes
    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-neutral-950 text-white">
                Checking your session...
            </div>
        );
    }

    // Redirect unauthenticated users
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
