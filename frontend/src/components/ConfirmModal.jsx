import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
    open,
    title,
    description,
    confirmLabel = 'Confirm',
    danger = false,
    busy = false,
    onConfirm,
    onCancel,
}) {
    useEffect(() => {
        if (!open) return undefined;
        function onKeyDown(e) {
            if (e.key === 'Escape' && !busy) onCancel?.();
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, busy, onCancel]);

    if (!open) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => !busy && onCancel?.()}
        >
            <div
                className="w-full max-w-md rounded-3xl border border-white/15 bg-[#121212] p-6 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span
                            className={`grid size-10 shrink-0 place-items-center rounded-xl border ${danger
                                    ? 'border-red-500/30 bg-red-500/10 text-red-400'
                                    : 'border-white/15 bg-white/5 text-white'
                                }`}
                        >
                            <AlertTriangle size={18} />
                        </span>
                        <h3 id="confirm-modal-title" className="text-base font-semibold text-white">
                            {title}
                        </h3>
                    </div>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onCancel}
                        aria-label="Close modal"
                        className="rounded-lg p-1.5 text-neutral-500 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                    >
                        <X size={16} />
                    </button>
                </div>

                <p className="mt-4 text-sm leading-6 text-neutral-400">{description}</p>

                <div className="mt-6 flex items-center justify-end gap-2.5">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onCancel}
                        className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-medium text-neutral-300 transition hover:border-white/30 hover:text-white disabled:opacity-40"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onConfirm}
                        className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition disabled:opacity-50 ${danger
                                ? 'bg-red-500 text-white hover:bg-red-400'
                                : 'bg-white text-black hover:bg-neutral-200'
                            }`}
                    >
                        {busy ? 'Working…' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
