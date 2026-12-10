import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import Brand from '../components/Brand.jsx';

export default function NotFound() {
    return (
        <main className="flex min-h-screen flex-col justify-between bg-[#080808] px-6 py-7 text-white sm:px-12">
            <Brand />

            <div className="mx-auto max-w-md text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-neutral-500">
                    404 / Not found
                </p>
                <h1 className="mt-4 text-5xl font-semibold tracking-[-0.04em]">
                    Page missing.
                </h1>
                <p className="mt-3 text-sm leading-6 text-neutral-400">
                    The route you requested does not exist inside CloudVault.
                </p>
                <Link
                    to="/"
                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-neutral-200"
                >
                    <ArrowLeft size={14} />
                    Back to CloudVault
                </Link>
            </div>

            <p className="text-xs text-neutral-600">CloudVault © 2026</p>
        </main>
    );
}
