import { useEffect, useState } from 'react';
import {
    Copy,
    Download,
    ExternalLink,
    FolderInput,
    Trash2,
    X,
} from 'lucide-react';
import { mediaApi } from '../media.api.js';
import { formatBytes, formatDate, formatDuration } from '../../../utils/format.js';
import { toast } from '../../../lib/toast.store.js';

export default function MediaPreviewModal({
    item,
    folders,
    onClose,
    onMove,
    onDelete,
}) {
    const [fetchedDetail, setFetchedDetail] = useState(null);
    const detail =
        fetchedDetail && item && fetchedDetail._id === item._id
            ? fetchedDetail
            : item;

    useEffect(() => {
        if (!item?._id) return undefined;

        let cancelled = false;
        mediaApi
            .getMediaById(item._id)
            .then((res) => {
                if (!cancelled && res?.media) {
                    setFetchedDetail(res.media);
                }
            })
            .catch(() => {
                // Fallback silently to the passed item if detail refresh fails
            });

        return () => {
            cancelled = true;
        };
    }, [item]);

    useEffect(() => {
        if (!item) return undefined;
        function onKeyDown(e) {
            if (e.key === 'Escape') onClose?.();
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [item, onClose]);

    if (!item || !detail) return null;

    const isVideo = detail.resourceType === 'video';
    const durationLabel = formatDuration(detail.duration);
    const currentFolderName =
        folders.find((f) => f._id === detail.folder)?.name || 'Root (Unsorted)';

    async function handleCopy() {
        try {
            await navigator.clipboard.writeText(detail.secureUrl);
            toast.success('Direct Cloudinary URL copied.');
        } catch {
            toast.error('Failed to copy URL.');
        }
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={detail.originalName}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
            onClick={onClose}
        >
            <div
                className="grid max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-[#101010] shadow-2xl lg:grid-cols-[minmax(0,1fr)_320px]"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex min-h-72 items-center justify-center bg-[#060606] p-4 sm:p-6">
                    {isVideo ? (
                        <video
                            src={detail.secureUrl}
                            controls
                            autoPlay
                            playsInline
                            className="max-h-[72vh] w-full rounded-xl object-contain"
                        />
                    ) : (
                        <img
                            src={detail.secureUrl}
                            alt={detail.originalName}
                            className="max-h-[72vh] w-auto rounded-xl object-contain"
                        />
                    )}
                </div>

                <aside className="flex flex-col justify-between overflow-y-auto border-t border-white/10 bg-[#111111] p-5 lg:border-l lg:border-t-0">
                    <div>
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                                    File Details
                                </p>
                                <h3
                                    className="mt-1 break-words text-base font-semibold text-white"
                                    title={detail.originalName}
                                >
                                    {detail.originalName}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close preview"
                                className="rounded-xl border border-white/10 p-1.5 text-neutral-400 transition hover:border-white/30 hover:text-white"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <dl className="mt-5 space-y-3 border-y border-white/10 py-4 text-xs">
                            <MetaRow label="Type" value={detail.mimeType || detail.resourceType} />
                            <MetaRow label="Format" value={detail.format?.toUpperCase()} />
                            <MetaRow label="Size" value={formatBytes(detail.size)} />
                            {detail.width && detail.height && (
                                <MetaRow
                                    label="Dimensions"
                                    value={`${detail.width} × ${detail.height} px`}
                                />
                            )}
                            {durationLabel && <MetaRow label="Duration" value={durationLabel} />}
                            <MetaRow label="Folder" value={currentFolderName} />
                            <MetaRow label="Uploaded" value={formatDate(detail.createdAt)} />
                        </dl>

                        <div className="mt-5">
                            <label className="block">
                                <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-400">
                                    <FolderInput size={12} />
                                    Move to folder
                                </span>
                                <select
                                    value={detail.folder || 'root'}
                                    onChange={async (e) => {
                                        const nextFolderId =
                                            e.target.value === 'root' ? null : e.target.value;
                                        const updated = await onMove(detail._id, nextFolderId);
                                        if (updated) setFetchedDetail(updated);
                                    }}
                                    className="w-full rounded-xl border border-white/10 bg-[#191919] px-3 py-2.5 text-xs text-white outline-none focus:border-white/40"
                                >
                                    <option value="root">Root (Unsorted)</option>
                                    {folders.map((folder) => (
                                        <option key={folder._id} value={folder._id}>
                                            {folder.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                    </div>

                    <div className="mt-6 space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={handleCopy}
                                className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#181818] px-3 py-2.5 text-xs font-medium text-white transition hover:border-white/35"
                            >
                                <Copy size={13} />
                                Copy URL
                            </button>
                            <a
                                href={detail.secureUrl}
                                target="_blank"
                                rel="noreferrer"
                                download={detail.originalName}
                                className="flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2.5 text-xs font-semibold text-black transition hover:bg-neutral-200"
                            >
                                <Download size={13} />
                                Open / Save
                            </a>
                        </div>

                        <a
                            href={detail.secureUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 px-3 py-2 text-xs text-neutral-400 transition hover:border-white/30 hover:text-white"
                        >
                            <ExternalLink size={13} />
                            View on CDN
                        </a>

                        <button
                            type="button"
                            onClick={() => onDelete(detail)}
                            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
                        >
                            <Trash2 size={13} />
                            Delete permanently
                        </button>
                    </div>
                </aside>
            </div>
        </div>
    );
}

function MetaRow({ label, value }) {
    if (!value) return null;
    return (
        <div className="flex items-center justify-between gap-3">
            <dt className="text-neutral-500">{label}</dt>
            <dd className="truncate font-medium text-neutral-200">{value}</dd>
        </div>
    );
}
