import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-950 text-white">

            <h1 className="text-6xl font-bold">
                404
            </h1>

            <p className="mt-4 text-neutral-400">
                Page not found.
            </p>

            <Link
                to="/login"
                className="mt-6 rounded-xl bg-blue-500 px-6 py-3 hover:bg-blue-600"
            >
                Go to Login
            </Link>

        </div>
    );
}