import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import {
    ArrowRight,
    Check,
    Circle,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    UserRound,
} from 'lucide-react';
import AuthLayout, { AuthField } from '../features/auth/components/AuthLayout.jsx';
import OtpVerificationForm from '../features/auth/components/OtpVerificationForm.jsx';
import { useAuthStore } from '../features/auth/auth.store.js';
import {
    PASSWORD_RULES,
    getPasswordValidationError,
} from '../features/auth/auth.validation.js';
import { extractErrorMessage } from '../lib/api.js';
import { toast } from '../lib/toast.store.js';

export default function Register() {
    const user = useAuthStore((s) => s.user);
    const loading = useAuthStore((s) => s.loading);
    const signup = useAuthStore((s) => s.signup);

    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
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

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');

        const passwordError = getPasswordValidationError(form.password);
        if (passwordError) {
            setError(passwordError);
            return;
        }

        setBusy(true);
        try {
            const res = await signup({
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password,
            });

            if (res?.requiresVerification) {
                setPendingEmail(res.email || form.email.trim());
                toast.info('Check your inbox for the 6-digit verification code.');
                return;
            }

            toast.success('Welcome to CloudVault!', 'Account created');
            navigate('/', { replace: true });
        } catch (err) {
            setError(
                extractErrorMessage(
                    err,
                    'Unable to connect. Check if the backend is running.'
                )
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <AuthLayout>
            {pendingEmail ? (
                <OtpVerificationForm
                    email={pendingEmail}
                    initialCooldown={60}
                    onBack={() => setPendingEmail('')}
                    onVerified={() => navigate('/', { replace: true })}
                />
            ) : (
                <div>
                    <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-neutral-500">
                        Private cloud media vault
                    </p>
                    <h1 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
                        Create your vault.
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-neutral-400">
                        Upload, organize into folders, and access your media securely from anywhere.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-9 space-y-5">
                        <AuthField icon={UserRound} label="Full name">
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                minLength={2}
                                maxLength={50}
                                autoComplete="name"
                                placeholder="Your name"
                                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-neutral-600"
                            />
                        </AuthField>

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
                                minLength={8}
                                maxLength={72}
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                placeholder="Min 8 chars, A-Z, a-z, 0-9, @#$%&"
                                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-neutral-600"
                            />
                        </AuthField>

                        <div className="rounded-xl border border-white/10 bg-[#121212] p-3.5">
                            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                                Password requirements
                            </p>
                            <ul className="grid gap-1.5 sm:grid-cols-2">
                                {PASSWORD_RULES.map((rule) => {
                                    const passed = rule.test(form.password);
                                    return (
                                        <li
                                            key={rule.id}
                                            className={`flex items-center gap-2 text-xs transition ${passed
                                                    ? 'text-emerald-400'
                                                    : form.password
                                                        ? 'text-neutral-400'
                                                        : 'text-neutral-500'
                                                }`}
                                        >
                                            {passed ? (
                                                <Check size={13} className="shrink-0" />
                                            ) : (
                                                <Circle size={11} className="shrink-0 opacity-50" />
                                            )}
                                            <span>{rule.label}</span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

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
                            disabled={busy}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-black transition hover:bg-neutral-200 disabled:opacity-50"
                        >
                            {busy ? 'Please wait…' : 'Create vault account'}
                            <ArrowRight size={18} />
                        </button>
                    </form>

                    <p className="mt-7 text-center text-sm text-neutral-500">
                        Already have a vault?{' '}
                        <Link className="font-medium text-white hover:underline" to="/login">
                            Sign in
                        </Link>
                    </p>
                </div>
            )}
        </AuthLayout>
    );
}
