import { useEffect, useRef, useState } from 'react';
import {
    ArrowUpRight,
    Check,
    CloudUpload,
    FileImage,
    Film,
    X,
} from 'lucide-react';
import { mediaApi } from '../media.api.js';
import { extractErrorMessage } from '../../../lib/api.js';
import { toast } from '../../../lib/toast.store.js';
import { formatBytes, validateMediaFile } from '../../../utils/format.js';

export default function UploadPanel({ folders, activeFolderId, onUploaded }) {
    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [folderChoice, setFolderChoice] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const [progress, setProgress] = useState(0);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const abortRef = useRef(null);
    const fileInputRef = useRef(null);

    const defaultFolder =
        activeFolderId && activeFolderId !== 'all' ? activeFolderId : 'root';
    const targetFolder =
        folderChoice?.forActive === activeFolderId
            ? folderChoice.value
            : defaultFolder;

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    function selectFile(selected) {
        if (!selected) return;
        const validationError = validateMediaFile(selected);
        if (validationError) {
            setError(validationError);
            setFile(null);
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            setPreviewUrl('');
            return;
        }
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(URL.createObjectURL(selected));
        setFile(selected);
        setProgress(0);
        setError('');
    }

    function clearFile() {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl('');
        setFile(null);
        setProgress(0);
        setError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    function handleDrop(e) {
        e.preventDefault();
        setDragActive(false);
        if (uploading) return;
        const dropped = e.dataTransfer?.files?.[0];
        if (dropped) selectFile(dropped);
    }

    async function handleUpload(e) {
        e.preventDefault();
        if (!file || uploading) return;

        const controller = new AbortController();
        abortRef.current = controller;
        setUploading(true);
        setError('');
        setProgress(0);

        try {
            const data = await mediaApi.uploadMedia({
                file,
                folderId: targetFolder,
                onProgress: setProgress,
                signal: controller.signal,
            });

            toast.success(`"${file.name}" added to your vault.`, 'Upload complete');
            clearFile();
            onUploaded?.(data.media);
        } catch (err) {
            const msg = extractErrorMessage(err, 'Upload failed.');
            setError(msg);
            if (msg !== 'Request cancelled.') {
                toast.error(msg, 'Upload failed');
            }
        } finally {
            abortRef.current = null;
            setUploading(false);
        }
    }

    function cancelUpload() {
        abortRef.current?.abort();
    }

    const isVideo = file?.type.startsWith('video/');

    return (
        <form
            onSubmit={handleUpload}
            className="rounded-3xl border border-white/10 bg-[#111111] p-5"
        >
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                        Upload
                    </p>
                    <h2 className="mt-1 text-lg font-semibold tracking-tight text-white">
                        Add to CloudVault
                    </h2>
                </div>
                <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-[#181818] text-white">
                    <CloudUpload size={17} />
                </span>
            </div>

            {!file ? (
                <label
                    onDragOver={(e) => {
                        e.preventDefault();
                        if (!uploading) setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={handleDrop}
                    className={`flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-6 text-center transition ${dragActive
                            ? 'border-white bg-white/10'
                            : 'border-white/20 bg-[#171717] hover:border-white/45 hover:bg-[#1c1c1c]'
                        }`}
                >
                    <span className="mb-3 grid size-11 place-items-center rounded-full bg-white text-black">
                        <CloudUpload size={19} />
                    </span>
                    <span className="text-sm font-medium text-white">
                        Drop an image or video here
                    </span>
                    <span className="mt-1 text-xs text-neutral-500">
                        or click to browse • max 50 MB
                    </span>
                    <span className="mt-2 text-[10px] uppercase tracking-[0.14em] text-neutral-600">
                        JPG · PNG · WebP · GIF · MP4 · WebM · MOV
                    </span>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                        disabled={uploading}
                        className="sr-only"
                        onChange={(e) => selectFile(e.target.files?.[0])}
                    />
                </label>
            ) : (
                <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#171717]">
                    <div className="relative aspect-video bg-black/50">
                        {isVideo ? (
                            <video
                                src={previewUrl}
                                muted
                                playsInline
                                preload="metadata"
                                className="h-full w-full object-contain"
                            />
                        ) : (
                            <img
                                src={previewUrl}
                                alt={file.name}
                                className="h-full w-full object-cover"
                            />
                        )}
                        {!uploading && (
                            <button
                                type="button"
                                onClick={clearFile}
                                aria-label="Remove selected file"
                                className="absolute right-2.5 top-2.5 grid size-7 place-items-center rounded-full bg-black/75 text-white backdrop-blur transition hover:bg-black"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>
                    <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                        <div className="flex min-w-0 items-center gap-2">
                            {isVideo ? (
                                <Film size={14} className="shrink-0 text-neutral-400" />
                            ) : (
                                <FileImage size={14} className="shrink-0 text-neutral-400" />
                            )}
                            <span className="truncate text-xs font-medium text-white">
                                {file.name}
                            </span>
                        </div>
                        <span className="shrink-0 text-[11px] text-neutral-400">
                            {formatBytes(file.size)}
                        </span>
                    </div>
                </div>
            )}

            <div className="mt-4">
                <label className="block">
                    <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-400">
                        Destination folder
                    </span>
                    <select
                        value={targetFolder}
                        disabled={uploading}
                        onChange={(e) =>
                            setFolderChoice({
                                forActive: activeFolderId,
                                value: e.target.value,
                            })
                        }
                        className="w-full rounded-xl border border-white/10 bg-[#1a1a1a] px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-white/45 disabled:opacity-50"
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

            {uploading && (
                <div className="mt-4" aria-live="polite">
                    <div className="mb-1.5 flex items-center justify-between text-xs text-neutral-400">
                        <span>
                            {progress >= 100
                                ? 'Saving to CloudVault…'
                                : 'Uploading file…'}
                        </span>
                        <span className="font-medium text-white">{progress}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                            className="h-full rounded-full bg-white transition-all duration-200"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            )}

            {error && (
                <p
                    role="alert"
                    className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300"
                >
                    {error}
                </p>
            )}

            <div className="mt-4 flex gap-2">
                <button
                    type="submit"
                    disabled={!file || uploading}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    {uploading ? (
                        <>
                            <Check size={14} className="animate-pulse" />
                            Uploading…
                        </>
                    ) : (
                        <>
                            Upload to Vault
                            <ArrowUpRight size={15} />
                        </>
                    )}
                </button>

                {uploading && (
                    <button
                        type="button"
                        onClick={cancelUpload}
                        className="rounded-xl border border-white/15 px-3.5 py-3 text-xs font-medium text-neutral-300 transition hover:border-white/40 hover:text-white"
                    >
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
}
