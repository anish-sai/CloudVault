import { useState } from 'react';
import {
    Check,
    Folder,
    FolderOpen,
    FolderPlus,
    Layers,
    Pencil,
    Trash2,
    X,
} from 'lucide-react';

export default function FolderSidebar({
    folders,
    activeFolderId,
    loading,
    onSelectFolder,
    onCreateFolder,
    onRenameFolder,
    onDeleteFolder,
}) {
    const [creating, setCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const [busyCreate, setBusyCreate] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');
    const [busyEdit, setBusyEdit] = useState(false);

    async function handleCreate(e) {
        e.preventDefault();
        const clean = newName.trim();
        if (!clean) return;
        setBusyCreate(true);
        try {
            const created = await onCreateFolder(clean);
            if (created) {
                setNewName('');
                setCreating(false);
            }
        } finally {
            setBusyCreate(false);
        }
    }

    function startEdit(folder) {
        setEditingId(folder._id);
        setEditName(folder.name);
    }

    async function submitEdit(e, folderId) {
        e.preventDefault();
        const clean = editName.trim();
        if (!clean) return;
        setBusyEdit(true);
        try {
            const ok = await onRenameFolder(folderId, clean);
            if (ok) {
                setEditingId(null);
                setEditName('');
            }
        } finally {
            setBusyEdit(false);
        }
    }

    return (
        <section
            aria-label="Folders"
            className="rounded-3xl border border-white/10 bg-[#111111] p-5"
        >
            <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400">
                    Folders
                </h2>
                <button
                    type="button"
                    onClick={() => {
                        setCreating((prev) => !prev);
                        setNewName('');
                    }}
                    className="flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-medium text-neutral-300 transition hover:border-white/40 hover:text-white"
                >
                    <FolderPlus size={12} />
                    New
                </button>
            </div>

            {creating && (
                <form onSubmit={handleCreate} className="mb-3 flex items-center gap-1.5">
                    <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        maxLength={50}
                        autoFocus
                        placeholder="Folder name…"
                        className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#191919] px-3 py-2 text-xs text-white outline-none placeholder:text-neutral-600 focus:border-white/50"
                    />
                    <button
                        type="submit"
                        disabled={busyCreate || !newName.trim()}
                        aria-label="Create folder"
                        className="grid size-8 shrink-0 place-items-center rounded-xl bg-white text-black transition hover:bg-neutral-200 disabled:opacity-40"
                    >
                        <Check size={14} />
                    </button>
                    <button
                        type="button"
                        onClick={() => setCreating(false)}
                        aria-label="Cancel creating folder"
                        className="grid size-8 shrink-0 place-items-center rounded-xl border border-white/10 text-neutral-400 hover:text-white"
                    >
                        <X size={14} />
                    </button>
                </form>
            )}

            <nav className="space-y-1">
                <FolderNavItem
                    icon={<Layers size={15} />}
                    label="All files"
                    active={activeFolderId === 'all'}
                    onClick={() => onSelectFolder('all')}
                />
                <FolderNavItem
                    icon={<FolderOpen size={15} />}
                    label="Root (Unsorted)"
                    active={activeFolderId === 'root'}
                    onClick={() => onSelectFolder('root')}
                />

                {folders.length > 0 && (
                    <div className="my-2 border-t border-white/10 pt-2">
                        {folders.map((folder) => {
                            const isEditing = editingId === folder._id;
                            const isActive = activeFolderId === folder._id;

                            if (isEditing) {
                                return (
                                    <form
                                        key={folder._id}
                                        onSubmit={(e) => submitEdit(e, folder._id)}
                                        className="flex items-center gap-1.5 py-1"
                                    >
                                        <input
                                            type="text"
                                            value={editName}
                                            onChange={(e) => setEditName(e.target.value)}
                                            maxLength={50}
                                            autoFocus
                                            className="min-w-0 flex-1 rounded-xl border border-white/25 bg-[#1a1a1a] px-2.5 py-1.5 text-xs text-white outline-none"
                                        />
                                        <button
                                            type="submit"
                                            disabled={busyEdit || !editName.trim()}
                                            aria-label="Save folder name"
                                            className="grid size-7 shrink-0 place-items-center rounded-lg bg-white text-black disabled:opacity-40"
                                        >
                                            <Check size={13} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setEditingId(null)}
                                            aria-label="Cancel rename"
                                            className="grid size-7 shrink-0 place-items-center rounded-lg text-neutral-400 hover:text-white"
                                        >
                                            <X size={13} />
                                        </button>
                                    </form>
                                );
                            }

                            return (
                                <div
                                    key={folder._id}
                                    className={`group flex items-center justify-between gap-1 rounded-xl px-2.5 py-2 text-xs transition ${isActive
                                            ? 'bg-white text-black font-semibold'
                                            : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                                        }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => onSelectFolder(folder._id)}
                                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                                    >
                                        <Folder size={15} className="shrink-0" />
                                        <span className="truncate">{folder.name}</span>
                                    </button>

                                    <div
                                        className={`flex shrink-0 items-center gap-0.5 transition ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                                            }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => startEdit(folder)}
                                            aria-label={`Rename ${folder.name}`}
                                            className={`rounded-lg p-1 transition ${isActive
                                                    ? 'text-black/70 hover:bg-black/10 hover:text-black'
                                                    : 'text-neutral-400 hover:bg-white/10 hover:text-white'
                                                }`}
                                        >
                                            <Pencil size={12} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onDeleteFolder(folder)}
                                            aria-label={`Delete ${folder.name}`}
                                            className={`rounded-lg p-1 transition ${isActive
                                                    ? 'text-black/70 hover:bg-red-500/20 hover:text-red-700'
                                                    : 'text-neutral-400 hover:bg-red-500/15 hover:text-red-400'
                                                }`}
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {!loading && folders.length === 0 && (
                    <p className="px-2.5 pt-2 text-[11px] leading-5 text-neutral-600">
                        No custom folders yet. Create one to organize your media.
                    </p>
                )}
            </nav>
        </section>
    );
}

function FolderNavItem({ icon, label, active, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition ${active
                    ? 'bg-white font-semibold text-black'
                    : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                }`}
        >
            <span className="shrink-0">{icon}</span>
            <span className="truncate">{label}</span>
        </button>
    );
}
