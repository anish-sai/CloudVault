
import { useNavigate } from "react-router-dom";

import { useAuthStore } from "../features/auth/auth.store";

export default function Dashboard() {
    const navigate = useNavigate();

    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

    async function handleLogout() {
        try {
            await logout();
            navigate("/login", { replace: true });
        } catch {
            // The store clears local user state even on failure.
            navigate("/login", { replace: true });
        }
    }

    return (
        <div className="min-h-screen bg-neutral-950 p-8 text-white">

            <div className="flex items-center justify-between">

                <div>
                    <h1 className="text-3xl font-semibold">
                        CloudVault Dashboard
                    </h1>

                    <p className="mt-2 text-neutral-400">
                        Welcome, {user?.name || user?.email}
                    </p>
                </div>

                <button
                    onClick={handleLogout}
                    className="rounded-xl bg-red-500 px-5 py-3 font-medium hover:bg-red-600"
                >
                    Logout
                </button>

            </div>

            <div className="mt-10 rounded-2xl border border-neutral-800 bg-neutral-900 p-8">

                <h2 className="text-xl font-semibold">
                    Authentication successful!
                </h2>

                <p className="mt-3 text-neutral-400">
                    Your account is connected to the CloudVault backend.
                </p>

            </div>

        </div>
    );
}
