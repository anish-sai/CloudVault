import { HardDrive, RefreshCw } from 'lucide-react';
import { formatBytes } from '../../../utils/format.js';

export default function StorageCard({ storage, loading, reconciling, onReconcile }) {
    const used = storage?.used ?? 0;
    const limit = storage?.limit ?? 5 * 1024 * 1024 * 1024;
    const remaining = storage?.remaining ?? Math.max(limit - used, 0);
    const pct = Math.min(100, Math.max(0, storage?.usagePercentage ?? 0));

    const barColor =
        pct >= 95 ? 'bg-red-400' : pct >= 80 ? 'bg-amber-400' : 'bg-white';

    return (
        <section
            aria-label="Storage quota"
            className="rounded-3xl border border-white/10 bg-[#111111] p-5"
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-xl border border-white/10 bg-[#181818] text-neutral-300">
                        <HardDrive size={15} />
                    </span>
                    <div>
                        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400">
                            Vault Storage
                        </h2>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onReconcile}
                    disabled={reconciling || loading}
                    title="Recalculate storage from active files"
                    className="flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-medium text-neutral-400 transition hover:border-white/30 hover:text-white disabled:opacity-40"
                >
                    <RefreshCw size={11} className={reconciling ? 'animate-spin' : ''} />
                    {reconciling ? 'Syncing…' : 'Sync'}
                </button>
            </div>

            <div className="mt-4">
                <div className="flex items-baseline justify-between gap-2">
                    <span className="text-lg font-semibold tracking-tight text-white">
                        {loading ? '—' : formatBytes(used)}
                    </span>
                    <span className="text-xs text-neutral-500">
                        of {formatBytes(limit)}
                    </span>
                </div>

                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${pct}%` }}
                    />
                </div>

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-neutral-500">
                    <span>{pct.toFixed(1)}% used</span>
                    <span>{formatBytes(remaining)} free</span>
                </div>
            </div>
        </section>
    );
}
