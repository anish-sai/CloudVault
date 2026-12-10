import {
    Copy,
    ExternalLink,
    FolderInput,
    Image as ImageIcon,
    Maximize2,
    Trash2,
    Video as VideoIcon,
} from 'lucide-react';
import { formatBytes, formatDate, formatDuration } from '../../../utils/format.js';
import { toast } from '../../../lib/toast.store.js';

export default function MediaCard({
    item,
    viewMode,
    folderName,
    folders,
    onPreview,
    onMove,
    onDelete,
}) {
    const isVideo = item.resourceType === 'video';
    const durationLabel = formatDuration(item.duration);

    async function handleCopyUrl() {
        try {
            await navigator.clipboard.writeText(item.secureUrl);
            toast.success('Media link copied to clipboard.');
        } catch {
            toast.error('Could not copy link.');
        }
    }

    if (viewMode === 'list') {
        return (
            <article className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#121212] p-3 transition hover:border-white/25">
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <button
                        type="button"
                        onClick={() => onPreview(item)}
                        className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-[#1e1e1e] text-left"
                    >
                        {isVideo ? (
                            <video
                                src={item.secureUrl}
                                muted
                                preload="metadata"
                                playsInline
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <img
                                src={item.secureUrl}
                                alt={item.originalName}
                                loading="lazy"
                                className="h-full w-full object-cover"
                            />
                        )}
                        <span className="absolute bottom-1 right-1 rounded bg-black/75 p-0.5 text-white">
                            {isVideo ? <VideoIcon size={10} /> : <ImageIcon size={10} />}
                        </span>
                    </button>

                    <div className="min-w-0 flex-1">
                        <button
                            type="button"
                            onClick={() => onPreview(item)}
                            className="block max-w-full truncate text-left text-sm font-medium text-white hover:underline"
                            title={item.originalName}
                        >
                            {item.originalName}
                        </button>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-500">
                            <span>{isVideo ? 'Video' : 'Image'}</span>
                            <span>{formatBytes(item.size)}</span>
                            {durationLabel && <span>{durationLabel}</span>}
                            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-neutral-300">
                                {folderName}
                            </span>
                            <span>{formatDate(item.createdAt)}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#181818] px-2.5 py-1.5 text-[11px] text-neutral-400">
                        <FolderInput size={12} />
                        <select
                            aria-label={`Move ${item.originalName} to folder`}
                            value={item.folder || 'root'}
                            onChange={(e) =>
                                onMove(item._id, e.target.value === 'root' ? null : e.target.value)
                            }
                            className="max-w-28 bg-transparent text-xs text-white outline-none"
                        >
                            <option value="root" className="bg-[#181818]">
                                Root
                            </option>
                            {folders.map((folder) => (
                                <option key={folder._id} value={folder._id} className="bg-[#181818]">
                                    {folder.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <button
                        type="button"
                        onClick={handleCopyUrl}
                        aria-label="Copy media URL"
                        title="Copy link"
                        className="rounded-xl border border-white/10 p-2 text-neutral-400 transition hover:border-white/30 hover:text-white"
                    >
                        <Copy size={14} />
                    </button>
                    <button
                        type="button"
                        onClick={() => onPreview(item)}
                        aria-label="Preview media"
                        title="Preview"
                        className="rounded-xl border border-white/10 p-2 text-neutral-400 transition hover:border-white/30 hover:text-white"
                    >
                        <Maximize2 size={14} />
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete(item)}
                        aria-label={`Delete ${item.originalName}`}
                        title="Delete"
                        className="rounded-xl border border-white/10 p-2 text-neutral-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            </article>
        );
    }

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121212] transition hover:border-white/25">
            <div className="relative aspect-video overflow-hidden bg-[#1d1d1d]">
                {isVideo ? (
                    <video
                        src={item.secureUrl}
                        controls
                        preload="metadata"
                        playsInline
                        className="h-full w-full object-contain"
                        aria-label={item.originalName}
                    />
                ) : (
                    <button
                        type="button"
                        onClick={() => onPreview(item)}
                        className="block h-full w-full"
                        aria-label={`Preview ${item.originalName}`}
                    >
                        <img
                            src={item.secureUrl}
                            alt={item.originalName}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                    </button>
                )}

                <div className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-1.5">
                    <span className="flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white backdrop-blur-sm">
                        {isVideo ? <VideoIcon size={10} /> : <ImageIcon size={10} />}
                        {item.format || item.resourceType}
                    </span>
                    {durationLabel && (
                        <span className="rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-medium text-neutral-200 backdrop-blur-sm">
                            {durationLabel}
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => onPreview(item)}
                    aria-label={`Inspect ${item.originalName}`}
                    className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-black/70 text-white opacity-0 backdrop-blur-sm transition hover:bg-black group-hover:opacity-100 focus:opacity-100"
                >
                    <Maximize2 size={13} />
                </button>
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                    <div className="flex items-start justify-between gap-2">
                        <h3
                            className="truncate text-sm font-semibold text-white"
                            title={item.originalName}
                        >
                            {item.originalName}
                        </h3>
                        <a
                            href={item.secureUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Open original in new tab"
                            title="Open original"
                            className="shrink-0 text-neutral-500 transition hover:text-white"
                        >
                            <ExternalLink size={14} />
                        </a>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-neutral-500">
                        <span>{formatBytes(item.size)}</span>
                        <span>•</span>
                        <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-neutral-300">
                            {folderName}
                        </span>
                        <span>•</span>
                        <span>{formatDate(item.createdAt)}</span>
                    </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <label className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-white/10 bg-[#181818] px-2.5 py-1.5 text-[11px] text-neutral-400">
                        <FolderInput size={12} className="shrink-0" />
                        <select
                            aria-label={`Move ${item.originalName} to folder`}
                            value={item.folder || 'root'}
                            onChange={(e) =>
                                onMove(item._id, e.target.value === 'root' ? null : e.target.value)
                            }
                            className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none"
                        >
                            <option value="root" className="bg-[#181818]">
                                Root
                            </option>
                            {folders.map((folder) => (
                                <option key={folder._id} value={folder._id} className="bg-[#181818]">
                                    {folder.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <div className="flex shrink-0 items-center gap-1">
                        <button
                            type="button"
                            onClick={handleCopyUrl}
                            aria-label="Copy link"
                            title="Copy link"
                            className="rounded-lg border border-white/10 p-1.5 text-neutral-400 transition hover:border-white/30 hover:text-white"
                        >
                            <Copy size={13} />
                        </button>
                        <button
                            type="button"
                            onClick={() => onDelete(item)}
                            aria-label={`Delete ${item.originalName}`}
                            title="Delete file"
                            className="rounded-lg border border-white/10 p-1.5 text-neutral-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
                        >
                            <Trash2 size={13} />
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}
