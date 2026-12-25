'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface AdminPaginationBarProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  itemLabel: string;
  isLoading?: boolean;
  onPageChange: (nextPage: number) => void;
}

export const AdminPaginationBar: React.FC<AdminPaginationBarProps> = ({
  page,
  totalPages,
  total,
  limit,
  itemLabel,
  isLoading = false,
  onPageChange,
}) => {
  if (total === 0) return null;
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#5A5752]">
      <span>
        Showing <strong className="text-[#252525]">{start}–{end}</strong> of{' '}
        <strong className="text-[#252525]">{total}</strong> {itemLabel}
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1 || isLoading}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          className="h-8 px-2.5 rounded-lg bg-white border border-[#EAE5DC] hover:border-[#164B36] text-[#252525] font-semibold inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Prev</span>
        </button>

        <span className="px-2.5 text-[11.5px] font-bold text-[#164B36]">
          Page {page} / {totalPages}
        </span>

        <button
          type="button"
          disabled={page >= totalPages || isLoading}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          className="h-8 px-2.5 rounded-lg bg-white border border-[#EAE5DC] hover:border-[#164B36] text-[#252525] font-semibold inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
