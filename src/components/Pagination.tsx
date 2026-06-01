import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  total: number;
  limit: number;
  offset: number;
  onPageChange: (offset: number) => void;
  onLimitChange?: (limit: number) => void;
}

export function Pagination({ total, limit, offset, onPageChange, onLimitChange }: PaginationProps) {
  const currentPage = Math.floor(offset / limit) + 1;
  const totalPages = Math.ceil(total / limit);
  const hasPrev = offset > 0;
  const hasNext = offset + limit < total;

  const pages = [];
  const maxVisible = 5;
  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-sentry-hairline-violet">
      <div className="flex items-center gap-3">
        <span className="text-sm text-sentry-on-dark-muted">
          Mostrando {offset + 1}–{Math.min(offset + limit, total)} de {total}
        </span>
        {onLimitChange && (
          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="input-field w-20 text-xs py-1"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        )}
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(offset - limit)}
          disabled={!hasPrev}
          className="p-1 rounded-md text-sentry-on-dark-muted hover:text-white hover:bg-sentry-violet-deep disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pages.map((page) => (
          <button
            key={page}
            onClick={() => onPageChange((page - 1) * limit)}
            className={`px-2.5 py-1 rounded-md text-sm font-medium transition-colors ${
              page === currentPage
                ? 'bg-sentry-violet-deep text-white'
                : 'text-sentry-on-dark-muted hover:text-white hover:bg-sentry-violet-deep/50'
            }`}
          >
            {page}
          </button>
        ))}
        <button
          onClick={() => onPageChange(offset + limit)}
          disabled={!hasNext}
          className="p-1 rounded-md text-sentry-on-dark-muted hover:text-white hover:bg-sentry-violet-deep disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
