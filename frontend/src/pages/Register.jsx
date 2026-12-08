import { Link } from "react-router-dom";
import Brand from "../components/Brand";

export default function Register() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-neutral-950 px-4 text-white">

            <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-8">

                <Brand />

                <div className="mt-10">
                    <h2 className="text-2xl font-semibold">
                        Create your account
                    </h2>

                    <p className="mt-2 text-sm text-neutral-400">
                        Start organizing your files with CloudVault.
                    </p>
                </div>

                <form className="mt-8 space-y-5">

                    <div>
                        <label className="mb-2 block text-sm">
                            Full name
                        </label>

                        <input
                            type="text"
                            placeholder="Your name"
                            className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm">
                            Email address
                        </label>

                        <input
                            type="email"
                            placeholder="you@example.com"
                            className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm">
                            Password
                        </label>

                        <input
                            type="password"
                            placeholder="Create a password"
                            className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <button
                        type="button"
                        className="w-full rounded-xl bg-blue-500 py-3 font-medium transition hover:bg-blue-600"
                    >
                        Create Account
                    </button>

                </form>

                <p className="mt-6 text-center text-sm text-neutral-400">
                    Already have an account?{" "}

                    <Link
                        to="/login"
                        className="text-blue-400 hover:text-blue-300"
                    >
                        Sign in
                    </Link>
                </p>

            </div>
        </div>
    );
}