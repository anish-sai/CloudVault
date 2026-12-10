import { useCallback, useEffect, useMemo, useState } from 'react';
import { Folder, Image as ImageIcon, LogOut, UserRound } from 'lucide-react';
import Brand from '../components/Brand.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import StorageCard from '../features/storage/components/StorageCard.jsx';
import FolderSidebar from '../features/folders/components/FolderSidebar.jsx';
import UploadPanel from '../features/media/components/UploadPanel.jsx';
import MediaToolbar from '../features/media/components/MediaToolbar.jsx';
import MediaCard from '../features/media/components/MediaCard.jsx';
import MediaPreviewModal from '../features/media/components/MediaPreviewModal.jsx';
import Pagination from '../features/media/components/Pagination.jsx';
import { mediaApi } from '../features/media/media.api.js';
import { foldersApi } from '../features/folders/folders.api.js';
import { storageApi } from '../features/storage/storage.api.js';
import { useAuthStore } from '../features/auth/auth.store.js';
import { extractErrorMessage } from '../lib/api.js';
import { toast } from '../lib/toast.store.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { formatBytes, formatDate } from '../utils/format.js';

export default function Dashboard() {
    const user = useAuthStore((s) => s.user);
    const logout = useAuthStore((s) => s.logout);
    const clearUser = useAuthStore((s) => s.clearUser);

    const [profile, setProfile] = useState(null);
    const [profileOpen, setProfileOpen] = useState(false);

    const [storage, setStorage] = useState(null);
    const [storageLoading, setStorageLoading] = useState(true);
    const [reconciling, setReconciling] = useState(false);

    const [folders, setFolders] = useState([]);
    const [foldersLoading, setFoldersLoading] = useState(true);

    const [media, setMedia] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 12,
        totalItems: 0,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
    });
    const [mediaLoading, setMediaLoading] = useState(true);
    const [mediaError, setMediaError] = useState('');

    // Query controls
    const [activeFolderId, setActiveFolderId] = useState('all');
    const [searchInput, setSearchInput] = useState('');
    const debouncedSearch = useDebounce(searchInput, 350);
    const [typeFilter, setTypeFilter] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [page, setPage] = useState(1);
    const [viewMode, setViewMode] = useState('grid');

    // Modals
    const [previewItem, setPreviewItem] = useState(null);
    const [deleteMediaTarget, setDeleteMediaTarget] = useState(null);
    const [deletingMedia, setDeletingMedia] = useState(false);
    const [deleteFolderTarget, setDeleteFolderTarget] = useState(null);
    const [deletingFolder, setDeletingFolder] = useState(false);

    const handleAuthFailure = useCallback(
        (err) => {
            if (err?.response?.status === 401) {
                clearUser();
                toast.error('Your session expired. Please sign in again.');
                return true;
            }
            return false;
        },
        [clearUser]
    );

    const loadStorage = useCallback(async () => {
        try {
            const data = await storageApi.getStorageUsage();
            setStorage(data.storage);
        } catch (err) {
            handleAuthFailure(err);
        } finally {
            setStorageLoading(false);
        }
    }, [handleAuthFailure]);

    const loadProfile = useCallback(async () => {
        try {
            const data = await storageApi.getProfile();
            setProfile(data.user);
        } catch (err) {
            handleAuthFailure(err);
        }
    }, [handleAuthFailure]);

    const loadFolders = useCallback(async () => {
        try {
            const data = await foldersApi.getFolders();
            setFolders(data.folders || []);
        } catch (err) {
            if (!handleAuthFailure(err)) {
                toast.error(extractErrorMessage(err, 'Failed to load folders.'));
            }
        } finally {
            setFoldersLoading(false);
        }
    }, [handleAuthFailure]);

    const loadMedia = useCallback(async () => {
        try {
            const data = await mediaApi.getMedia({
                page,
                limit: 12,
                search: debouncedSearch,
                type: typeFilter,
                sort: sortBy,
                folderId: activeFolderId,
            });
            setMedia(data.media || []);
            if (data.pagination) {
                setPagination(data.pagination);
            }
            setMediaError('');
        } catch (err) {
            if (!handleAuthFailure(err)) {
                setMediaError(
                    extractErrorMessage(err, 'Could not load your media library.')
                );
            }
        } finally {
            setMediaLoading(false);
        }
    }, [
        page,
        debouncedSearch,
        typeFilter,
        sortBy,
        activeFolderId,
        handleAuthFailure,
    ]);

    useEffect(() => {
        let active = true;
        async function fetchInitial() {
            if (!active) return;
            await Promise.all([loadProfile(), loadStorage(), loadFolders()]);
        }
        fetchInitial();
        return () => {
            active = false;
        };
    }, [loadProfile, loadStorage, loadFolders]);

    useEffect(() => {
        let active = true;
        async function fetchMedia() {
            if (!active) return;
            await loadMedia();
        }
        fetchMedia();
        return () => {
            active = false;
        };
    }, [loadMedia]);

    function handleSelectFolder(folderId) {
        setActiveFolderId(folderId);
        setPage(1);
    }

    function handleSearchChange(value) {
        setSearchInput(value);
        setPage(1);
    }

    function handleTypeChange(value) {
        setTypeFilter(value);
        setPage(1);
    }

    function handleSortChange(value) {
        setSortBy(value);
        setPage(1);
    }

    async function handleUploaded() {
        await Promise.all([loadMedia(), loadStorage()]);
    }

    async function handleCreateFolder(name) {
        try {
            const data = await foldersApi.createFolder(name);
            setFolders((prev) => [data.folder, ...prev]);
            toast.success(`Folder "${data.folder.name}" created.`);
            return true;
        } catch (err) {
            if (!handleAuthFailure(err)) {
                toast.error(extractErrorMessage(err, 'Could not create folder.'));
            }
            return false;
        }
    }

    async function handleRenameFolder(folderId, name) {
        try {
            const data = await foldersApi.renameFolder(folderId, name);
            setFolders((prev) =>
                prev.map((f) => (f._id === folderId ? data.folder : f))
            );
            toast.success(`Renamed folder to "${data.folder.name}".`);
            return true;
        } catch (err) {
            if (!handleAuthFailure(err)) {
                toast.error(extractErrorMessage(err, 'Could not rename folder.'));
            }
            return false;
        }
    }

    async function handleConfirmDeleteFolder() {
        if (!deleteFolderTarget) return;
        setDeletingFolder(true);
        try {
            await foldersApi.deleteFolder(deleteFolderTarget._id);
            setFolders((prev) => prev.filter((f) => f._id !== deleteFolderTarget._id));
            toast.success(
                `Folder "${deleteFolderTarget.name}" deleted. Files moved to Root.`
            );
            if (activeFolderId === deleteFolderTarget._id) {
                setActiveFolderId('all');
                setPage(1);
            } else {
                loadMedia();
            }
            setDeleteFolderTarget(null);
        } catch (err) {
            if (!handleAuthFailure(err)) {
                toast.error(extractErrorMessage(err, 'Could not delete folder.'));
            }
        } finally {
            setDeletingFolder(false);
        }
    }

    async function handleMoveMedia(mediaId, targetFolderId) {
        try {
            const data = await mediaApi.moveMedia(mediaId, targetFolderId);
            const targetLabel =
                folders.find((f) => f._id === targetFolderId)?.name || 'Root';
            toast.success(`Moved file to ${targetLabel}.`);

            if (activeFolderId !== 'all') {
                loadMedia();
            } else {
                setMedia((prev) =>
                    prev.map((item) => (item._id === mediaId ? data.media : item))
                );
            }
            return data.media;
        } catch (err) {
            if (!handleAuthFailure(err)) {
                toast.error(extractErrorMessage(err, 'Could not move file.'));
            }
            return null;
        }
    }

    async function handleConfirmDeleteMedia() {
        if (!deleteMediaTarget) return;
        setDeletingMedia(true);
        try {
            await mediaApi.deleteMedia(deleteMediaTarget._id);
            toast.success(`"${deleteMediaTarget.originalName}" deleted.`);
            if (previewItem?._id === deleteMediaTarget._id) {
                setPreviewItem(null);
            }
            setDeleteMediaTarget(null);
            await Promise.all([loadMedia(), loadStorage()]);
        } catch (err) {
            if (!handleAuthFailure(err)) {
                toast.error(extractErrorMessage(err, 'Could not delete file.'));
            }
        } finally {
            setDeletingMedia(false);
        }
    }

    async function handleReconcileStorage() {
        setReconciling(true);
        try {
            const data = await storageApi.reconcileStorage();
            await loadStorage();
            if (data.storage?.corrected) {
                toast.info(
                    `Storage synced: ${formatBytes(data.storage.actual)} across ${data.storage.totalFiles} files.`
                );
            } else {
                toast.success('Storage quota is already up to date.');
            }
        } catch (err) {
            if (!handleAuthFailure(err)) {
                toast.error(extractErrorMessage(err, 'Could not sync storage.'));
            }
        } finally {
            setReconciling(false);
        }
    }

    async function handleLogout() {
        try {
            await logout();
            toast.info('Signed out of CloudVault.');
        } catch {
            toast.error('Could not log out cleanly.');
        }
    }

    const folderNameMap = useMemo(() => {
        const map = new Map();
        for (const f of folders) {
            map.set(f._id, f.name);
        }
        return map;
    }, [folders]);

    const activeFolderTitle = useMemo(() => {
        if (activeFolderId === 'all') return 'All files';
        if (activeFolderId === 'root') return 'Root (Unsorted)';
        return folderNameMap.get(activeFolderId) || 'Folder';
    }, [activeFolderId, folderNameMap]);

    const displayUser = profile || user;

    return (
        <div className="min-h-screen bg-[#080808] text-white">
            <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080808]/90 backdrop-blur-md">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
                    <Brand />

                    <div className="relative flex items-center gap-3">
                        {storage && (
                            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-[#121212] px-3.5 py-1.5 text-xs text-neutral-400 md:flex">
                                <span>{formatBytes(storage.used)}</span>
                                <span className="text-neutral-600">/</span>
                                <span className="text-neutral-500">
                                    {formatBytes(storage.limit)}
                                </span>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => setProfileOpen((prev) => !prev)}
                            className="flex items-center gap-2 rounded-full border border-white/15 bg-[#121212] px-3.5 py-2 text-xs font-medium text-neutral-200 transition hover:border-white/35"
                        >
                            <UserRound size={14} className="text-neutral-400" />
                            <span className="max-w-28 truncate">{displayUser?.name}</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-2 text-xs font-medium text-neutral-300 transition hover:border-white/40 hover:text-white"
                        >
                            <LogOut size={14} />
                            <span className="hidden sm:inline">Log out</span>
                        </button>

                        {profileOpen && (
                            <div className="absolute right-0 top-12 z-40 w-72 rounded-2xl border border-white/15 bg-[#121212] p-4 shadow-2xl">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                                    Account
                                </p>
                                <p className="mt-1.5 truncate text-sm font-semibold text-white">
                                    {displayUser?.name}
                                </p>
                                <p className="truncate text-xs text-neutral-400">
                                    {displayUser?.email}
                                </p>
                                {displayUser?.createdAt && (
                                    <p className="mt-2 text-[11px] text-neutral-500">
                                        Member since {formatDate(displayUser.createdAt)}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
                <div className="mb-10 flex flex-col gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.26em] text-neutral-500">
                            CloudVault Workspace
                        </p>
                        <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
                            Your media vault,{' '}
                            <span className="text-neutral-500">organized & instant.</span>
                        </h1>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                        <StatCard value={pagination.totalItems} label="In view" />
                        <StatCard value={folders.length} label="Folders" />
                        <StatCard
                            value={storage ? `${storage.usagePercentage.toFixed(0)}%` : '—'}
                            label="Quota used"
                        />
                    </div>
                </div>

                <div className="grid gap-8 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
                    <aside className="space-y-6">
                        <UploadPanel
                            folders={folders}
                            activeFolderId={activeFolderId}
                            onUploaded={handleUploaded}
                        />

                        <StorageCard
                            storage={storage}
                            loading={storageLoading}
                            reconciling={reconciling}
                            onReconcile={handleReconcileStorage}
                        />

                        <FolderSidebar
                            folders={folders}
                            activeFolderId={activeFolderId}
                            loading={foldersLoading}
                            onSelectFolder={handleSelectFolder}
                            onCreateFolder={handleCreateFolder}
                            onRenameFolder={handleRenameFolder}
                            onDeleteFolder={setDeleteFolderTarget}
                        />
                    </aside>

                    <section aria-label="Media library" className="min-w-0">
                        <MediaToolbar
                            folderTitle={activeFolderTitle}
                            totalItems={pagination.totalItems}
                            search={searchInput}
                            onSearchChange={handleSearchChange}
                            type={typeFilter}
                            onTypeChange={handleTypeChange}
                            sort={sortBy}
                            onSortChange={handleSortChange}
                            viewMode={viewMode}
                            onViewModeChange={setViewMode}
                            refreshing={mediaLoading}
                            onRefresh={loadMedia}
                        />

                        {mediaError && (
                            <p
                                role="alert"
                                className="mb-5 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
                            >
                                {mediaError}
                            </p>
                        )}

                        {mediaLoading ? (
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {Array.from({ length: 6 }).map((_, idx) => (
                                    <div
                                        key={idx}
                                        className="h-64 animate-pulse rounded-2xl border border-white/10 bg-[#121212]"
                                    />
                                ))}
                            </div>
                        ) : media.length === 0 ? (
                            <div className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#111111] px-6 text-center">
                                <div className="mb-4 grid size-12 place-items-center rounded-full border border-white/15 text-neutral-400">
                                    {activeFolderId !== 'all' ? (
                                        <Folder size={20} />
                                    ) : (
                                        <ImageIcon size={20} />
                                    )}
                                </div>
                                <h3 className="text-base font-semibold text-white">
                                    {debouncedSearch
                                        ? `No matches for "${debouncedSearch}"`
                                        : `No ${typeFilter === 'all' ? 'files' : `${typeFilter}s`} in ${activeFolderTitle}`}
                                </h3>
                                <p className="mt-2 max-w-sm text-xs leading-6 text-neutral-500">
                                    {debouncedSearch
                                        ? 'Try adjusting your search or clearing the active filters.'
                                        : 'Upload an image or video on the left to store it in CloudVault.'}
                                </p>
                            </div>
                        ) : viewMode === 'list' ? (
                            <div className="space-y-3">
                                {media.map((item) => (
                                    <MediaCard
                                        key={item._id}
                                        item={item}
                                        viewMode="list"
                                        folderName={
                                            item.folder ? folderNameMap.get(item.folder) || 'Folder' : 'Root'
                                        }
                                        folders={folders}
                                        onPreview={setPreviewItem}
                                        onMove={handleMoveMedia}
                                        onDelete={setDeleteMediaTarget}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {media.map((item) => (
                                    <MediaCard
                                        key={item._id}
                                        item={item}
                                        viewMode="grid"
                                        folderName={
                                            item.folder ? folderNameMap.get(item.folder) || 'Folder' : 'Root'
                                        }
                                        folders={folders}
                                        onPreview={setPreviewItem}
                                        onMove={handleMoveMedia}
                                        onDelete={setDeleteMediaTarget}
                                    />
                                ))}
                            </div>
                        )}

                        <Pagination pagination={pagination} onPageChange={setPage} />
                    </section>
                </div>
            </main>

            <MediaPreviewModal
                item={previewItem}
                folders={folders}
                onClose={() => setPreviewItem(null)}
                onMove={handleMoveMedia}
                onDelete={setDeleteMediaTarget}
            />

            <ConfirmModal
                open={Boolean(deleteMediaTarget)}
                title="Delete file permanently?"
                description={
                    deleteMediaTarget
                        ? `"${deleteMediaTarget.originalName}" will be permanently removed from Cloudinary and your CloudVault storage quota will be freed.`
                        : ''
                }
                confirmLabel="Delete file"
                danger
                busy={deletingMedia}
                onConfirm={handleConfirmDeleteMedia}
                onCancel={() => setDeleteMediaTarget(null)}
            />

            <ConfirmModal
                open={Boolean(deleteFolderTarget)}
                title="Delete folder?"
                description={
                    deleteFolderTarget
                        ? `Delete "${deleteFolderTarget.name}"? Any files inside this folder will not be deleted — they will automatically move to Root (Unsorted).`
                        : ''
                }
                confirmLabel="Delete folder"
                danger
                busy={deletingFolder}
                onConfirm={handleConfirmDeleteFolder}
                onCancel={() => setDeleteFolderTarget(null)}
            />
        </div>
    );
}

function StatCard({ value, label }) {
    return (
        <div className="min-w-24 rounded-2xl border border-white/10 bg-[#111111] p-4 sm:min-w-28">
            <div className="text-2xl font-semibold tracking-tight text-white">
                {value}
            </div>
            <div className="mt-1 text-xs text-neutral-500">{label}</div>
        </div>
    );
}
