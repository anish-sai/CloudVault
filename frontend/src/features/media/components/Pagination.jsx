import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ pagination, onPageChange }) {
    if (!pagination || pagination.totalPages <= 1) return null;

    const { page, totalPages, totalItems, hasPrevPage, hasNextPage } = pagination;

    return (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <p className="text-xs text-neutral-500">
                Page <span className="font-semibold text-white">{page}</span> of{' '}
                <span className="font-semibold text-white">{totalPages}</span> •{' '}
                {totalItems} total {totalItems === 1 ? 'file' : 'files'}
            </p>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    disabled={!hasPrevPage}
                    onClick={() => onPageChange(page - 1)}
                    className="flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-2 text-xs font-medium text-neutral-300 transition hover:border-white/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                    <ChevronLeft size={14} />
                    Previous
                </button>
                <button
                    type="button"
                    disabled={!hasNextPage}
                    onClick={() => onPageChange(page + 1)}
                    className="flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-2 text-xs font-medium text-neutral-300 transition hover:border-white/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                    Next
                    <ChevronRight size={14} />
                </button>
            </div>
        </div>
    );
}
