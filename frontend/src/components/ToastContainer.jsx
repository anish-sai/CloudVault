import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToastStore } from '../lib/toast.store.js';

const ICON_MAP = {
    success: <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />,
    error: <AlertCircle size={16} className="shrink-0 text-red-400" />,
    info: <Info size={16} className="shrink-0 text-sky-400" />,
};

const BORDER_MAP = {
    success: 'border-emerald-500/30',
    error: 'border-red-500/30',
    info: 'border-white/15',
};

export default function ToastContainer() {
    const toasts = useToastStore((s) => s.toasts);
    const removeToast = useToastStore((s) => s.removeToast);

    if (toasts.length === 0) return null;

    return (
        <div
            aria-live="polite"
            className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
        >
            {toasts.map((item) => (
                <div
                    key={item.id}
                    className={`pointer-events-auto flex items-start gap-3 rounded-2xl border bg-[#141414]/95 p-3.5 shadow-2xl backdrop-blur-md ${BORDER_MAP[item.type] || BORDER_MAP.info}`}
                >
                    <div className="mt-0.5">{ICON_MAP[item.type] || ICON_MAP.info}</div>
                    <div className="min-w-0 flex-1">
                        {item.title && (
                            <p className="text-xs font-semibold text-white">{item.title}</p>
                        )}
                        <p className="mt-0.5 text-xs leading-5 text-neutral-300">
                            {item.message}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => removeToast(item.id)}
                        aria-label="Dismiss notification"
                        className="rounded-lg p-1 text-neutral-500 transition hover:bg-white/10 hover:text-white"
                    >
                        <X size={14} />
                    </button>
                </div>
            ))}
        </div>
    );
}
