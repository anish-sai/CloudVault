import {
    ArrowUpDown,
    LayoutGrid,
    List,
    RefreshCw,
    Search,
    X,
} from 'lucide-react';

const TYPE_OPTIONS = [
    { value: 'all', label: 'All files' },
    { value: 'image', label: 'Images' },
    { value: 'video', label: 'Videos' },
];

const SORT_OPTIONS = [
    { value: 'newest', label: 'Newest first' },
    { value: 'oldest', label: 'Oldest first' },
    { value: 'largest', label: 'Largest size' },
    { value: 'smallest', label: 'Smallest size' },
];

export default function MediaToolbar({
    folderTitle,
    totalItems,
    search,
    onSearchChange,
    type,
    onTypeChange,
    sort,
    onSortChange,
    viewMode,
    onViewModeChange,
    refreshing,
    onRefresh,
}) {
    return (
        <div className="mb-6 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500">
                        Media Library
                    </p>
                    <div className="mt-1 flex items-baseline gap-3">
                        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                            {folderTitle}
                        </h2>
                        <span className="text-xs font-medium text-neutral-500">
                            {totalItems} {totalItems === 1 ? 'item' : 'items'}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex rounded-full border border-white/10 bg-[#141414] p-1">
                        <button
                            type="button"
                            onClick={() => onViewModeChange('grid')}
                            aria-label="Grid view"
                            className={`rounded-full p-1.5 transition ${viewMode === 'grid'
                                    ? 'bg-white text-black'
                                    : 'text-neutral-400 hover:text-white'
                                }`}
                        >
                            <LayoutGrid size={14} />
                        </button>
                        <button
                            type="button"
                            onClick={() => onViewModeChange('list')}
                            aria-label="List view"
                            className={`rounded-full p-1.5 transition ${viewMode === 'list'
                                    ? 'bg-white text-black'
                                    : 'text-neutral-400 hover:text-white'
                                }`}
                        >
                            <List size={14} />
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={refreshing}
                        className="flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-2 text-xs font-medium text-neutral-300 transition hover:border-white/40 hover:text-white disabled:opacity-40"
                    >
                        <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>
            </div>

            <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                    {TYPE_OPTIONS.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => onTypeChange(option.value)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${type === option.value
                                    ? 'bg-white text-black'
                                    : 'bg-[#171717] text-neutral-400 hover:text-white'
                                }`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative flex-1 sm:w-56 sm:flex-initial">
                        <Search
                            size={14}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            maxLength={100}
                            placeholder="Search filename…"
                            className="w-full rounded-full border border-white/10 bg-[#151515] py-1.5 pl-8 pr-8 text-xs text-white outline-none placeholder:text-neutral-600 focus:border-white/40"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => onSearchChange('')}
                                aria-label="Clear search"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                            >
                                <X size={13} />
                            </button>
                        )}
                    </div>

                    <label className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#151515] px-3 py-1.5 text-xs text-neutral-400">
                        <ArrowUpDown size={13} />
                        <select
                            value={sort}
                            onChange={(e) => onSortChange(e.target.value)}
                            aria-label="Sort media"
                            className="bg-transparent text-xs text-white outline-none"
                        >
                            {SORT_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value} className="bg-[#151515]">
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
            </div>
        </div>
    );
}
