import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Sparkles } from 'lucide-react';
import AuthLayout, { AuthField } from '../features/auth/components/AuthLayout.jsx';
import OtpVerificationForm from '../features/auth/components/OtpVerificationForm.jsx';
import { useAuthStore } from '../features/auth/auth.store.js';
import { extractErrorMessage } from '../lib/api.js';
import { toast } from '../lib/toast.store.js';

const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL || 'demo@cloudvault.app';
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD || 'Demo@1234';

export default function Login() {
    const user = useAuthStore((s) => s.user);
    const loading = useAuthStore((s) => s.loading);
    const login = useAuthStore((s) => s.login);

    const [form, setForm] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [demoBusy, setDemoBusy] = useState(false);
    const [pendingEmail, setPendingEmail] = useState('');
    const navigate = useNavigate();

    if (loading) {
        return (
            <div className="grid min-h-screen place-items-center bg-[#080808] text-xs uppercase tracking-[0.2em] text-neutral-500">
                Checking session…
            </div>
        );
    }

    if (user) {
        return <Navigate to="/" replace />;
    }

    function handleChange(event) {
        setForm({ ...form, [event.target.name]: event.target.value });
    }

    async function performLogin(credentials, isDemo = false) {
        setError('');
        if (isDemo) setDemoBusy(true);
        else setBusy(true);

        try {
            await login(credentials);
            toast.success(isDemo ? 'Signed in with Demo Account.' : 'Signed in to CloudVault.');
            navigate('/', { replace: true });
        } catch (err) {
            if (err?.response?.status === 403 && err?.response?.data?.requiresVerification) {
                setPendingEmail(err.response.data.email || credentials.email);
                setError('');
                toast.info('Please verify your email to finish signing in.');
                return;
            }

            setError(
                extractErrorMessage(
                    err,
                    'Unable to connect. Check if the backend is running.'
                )
            );
        } finally {
            setBusy(false);
            setDemoBusy(false);
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        await performLogin({
            email: form.email.trim(),
            password: form.password,
        });
    }

    async function handleDemoLogin() {
        setForm({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
        await performLogin({ email: DEMO_EMAIL, password: DEMO_PASSWORD }, true);
    }

    return (
        <AuthLayout>
            {pendingEmail ? (
                <OtpVerificationForm
                    email={pendingEmail}
                    initialCooldown={0}
                    onBack={() => setPendingEmail('')}
                    onVerified={() => navigate('/', { replace: true })}
                />
            ) : (
                <div>
                    <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-neutral-500">
                        Private cloud media vault
                    </p>
                    <h1 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
                        Welcome back.
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-neutral-400">
                        Sign in to access your private CloudVault library.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-9 space-y-5">
                        <AuthField icon={Mail} label="Email address">
                            <input
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                                type="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-neutral-600"
                            />
                        </AuthField>

                        <AuthField
                            icon={LockKeyhole}
                            label="Password"
                            trailing={
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    className="text-neutral-500 transition hover:text-white"
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            }
                        >
                            <input
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                required
                                minLength={1}
                                maxLength={72}
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-neutral-600"
                            />
                        </AuthField>

                        {error && (
                            <p
                                role="alert"
                                className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                            >
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={busy || demoBusy}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-black transition hover:bg-neutral-200 disabled:opacity-50"
                        >
                            {busy ? 'Please wait…' : 'Sign in'}
                            <ArrowRight size={18} />
                        </button>
                    </form>

                    <div className="mt-5 rounded-2xl border border-white/10 bg-[#121212] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold text-white">
                                    Recruiter / Guest Demo
                                </p>
                                <p className="mt-0.5 text-[11px] text-neutral-500">
                                    {DEMO_EMAIL} · {DEMO_PASSWORD}
                                </p>
                            </div>

                            <button
                                type="button"
                                disabled={busy || demoBusy}
                                onClick={handleDemoLogin}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-[#1b1b1b] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-white/45 hover:bg-[#242424] disabled:opacity-50"
                            >
                                <Sparkles size={13} />
                                {demoBusy ? 'Signing in…' : 'Try Demo Account'}
                            </button>
                        </div>
                    </div>

                    <p className="mt-7 text-center text-sm text-neutral-500">
                        New to CloudVault?{' '}
                        <Link className="font-medium text-white hover:underline" to="/register">
                            Create account
                        </Link>
                    </p>
                </div>
            )}
        </AuthLayout>
    );
}
