import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, KeyRound, RefreshCw } from 'lucide-react';
import { AuthField } from './AuthLayout.jsx';
import { useAuthStore } from '../auth.store.js';
import { extractErrorMessage } from '../../../lib/api.js';
import { toast } from '../../../lib/toast.store.js';

export default function OtpVerificationForm({
    email,
    initialCooldown = 60,
    onBack,
    onVerified,
}) {
    const verifyEmail = useAuthStore((s) => s.verifyEmail);
    const resendOtp = useAuthStore((s) => s.resendOtp);

    const [otp, setOtp] = useState('');
    const [cooldown, setCooldown] = useState(initialCooldown);
    const [busy, setBusy] = useState(false);
    const [resending, setResending] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (cooldown <= 0) return undefined;
        const timer = setInterval(() => {
            setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

    async function handleVerify(event) {
        event.preventDefault();
        if (otp.length !== 6) {
            setError('Please enter the 6-digit verification code.');
            return;
        }

        setError('');
        setBusy(true);
        try {
            await verifyEmail({ email, otp });
            toast.success('Email verified. Welcome to CloudVault!');
            onVerified?.();
        } catch (err) {
            setError(extractErrorMessage(err, 'Invalid or expired verification code.'));
        } finally {
            setBusy(false);
        }
    }

    async function handleResend() {
        if (!email || cooldown > 0 || resending) return;
        setError('');
        setResending(true);

        try {
            await resendOtp(email);
            setCooldown(60);
            toast.success('A new verification code has been sent.');
        } catch (err) {
            setError(extractErrorMessage(err, 'Could not resend verification code.'));
        } finally {
            setResending(false);
        }
    }

    return (
        <div>
            <button
                type="button"
                onClick={onBack}
                className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 transition hover:text-white"
            >
                <ArrowLeft size={14} />
                Back
            </button>

            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-neutral-500">
                Email verification
            </p>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                Check your inbox.
            </h1>
            <p className="mt-3 text-sm leading-6 text-neutral-400">
                Enter the 6-digit verification code sent to{' '}
                <span className="font-medium text-white">{email}</span>.
            </p>

            <form onSubmit={handleVerify} className="mt-8 space-y-5">
                <AuthField icon={KeyRound} label="6-Digit Code">
                    <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        className="w-full bg-transparent font-mono text-lg tracking-[0.35em] text-white outline-none placeholder:text-neutral-600"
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
                    disabled={busy || otp.length !== 6}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-black transition hover:bg-neutral-200 disabled:opacity-50"
                >
                    {busy ? 'Verifying…' : 'Verify & enter CloudVault'}
                    <ArrowRight size={18} />
                </button>
            </form>

            <div className="mt-6 flex items-center justify-between text-xs text-neutral-500">
                <span>Didn&apos;t receive the code?</span>
                <button
                    type="button"
                    onClick={handleResend}
                    disabled={cooldown > 0 || resending}
                    className="inline-flex items-center gap-1.5 font-medium text-white transition hover:underline disabled:cursor-not-allowed disabled:text-neutral-500 disabled:no-underline"
                >
                    <RefreshCw size={12} className={resending ? 'animate-spin' : ''} />
                    {cooldown > 0
                        ? `Resend in ${cooldown}s`
                        : resending
                            ? 'Sending…'
                            : 'Resend code'}
                </button>
            </div>
        </div>
    );
}
