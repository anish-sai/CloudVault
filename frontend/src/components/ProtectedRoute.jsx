import { Navigate, Outlet } from 'react-router';
import { Loader2 } from 'lucide-react';
import { useAuthStore } from '../features/auth/auth.store.js';

export default function ProtectedRoute() {
    const user = useAuthStore((s) => s.user);
    const loading = useAuthStore((s) => s.loading);

    if (loading) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#080808] text-neutral-400">
                <Loader2 size={22} className="animate-spin text-white" />
                <span className="text-xs uppercase tracking-[0.2em] text-neutral-500">
                    Verifying CloudVault session…
                </span>
            </div>
        );
    }

    return user ? <Outlet /> : <Navigate to="/login" replace />;
}
