"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface PaginationBarProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (nextPage: number) => void;
}

export function PaginationBar({
  page,
  pageSize,
  totalItems,
  onPageChange,
}: PaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(totalItems, safePage * pageSize);

  // Build compact page list with ellipsis
  const pages: (number | "ellipsis")[] = [];
  const addPage = (p: number) => {
    if (!pages.includes(p)) pages.push(p);
  };

  addPage(1);
  if (safePage > 3) pages.push("ellipsis");
  for (let p = Math.max(2, safePage - 1); p <= Math.min(totalPages - 1, safePage + 1); p++) {
    addPage(p);
  }
  if (safePage < totalPages - 2) pages.push("ellipsis");
  if (totalPages > 1) addPage(totalPages);

  return (
    <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row">
      <p className="text-xs text-[#64748B]">
        Mostrando <strong className="text-[#142B4F]">{startIdx}–{endIdx}</strong> de{" "}
        <strong className="text-[#142B4F]">{totalItems}</strong> registros
      </p>

      <div className="flex items-center gap-1">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-4 w-4" />
          Anterior
        </Button>

        <div className="hidden items-center gap-1 sm:flex">
          {pages.map((item, idx) =>
            item === "ellipsis" ? (
              <span key={`el-${idx}`} className="px-1.5 text-xs text-slate-400">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                className={cn(
                  "h-8 min-w-[32px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer",
                  item === safePage
                    ? "bg-[#2563EB] text-white"
                    : "text-[#64748B] hover:bg-slate-100 hover:text-[#142B4F]"
                )}
              >
                {item}
              </button>
            )
          )}
        </div>

        <span className="px-2 text-xs font-semibold text-[#142B4F] sm:hidden">
          {safePage} / {totalPages}
        </span>

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Próxima página"
        >
          Próxima
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

