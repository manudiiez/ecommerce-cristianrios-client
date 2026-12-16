import { Button } from "./button";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

/** "‹ Anterior · Página X de Y · Siguiente ›". No se muestra si hay una sola página. */
export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button variant="ghost" size="sm" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
        ‹ Anterior
      </Button>
      <span className="text-[13px] text-ink-soft">
        Página {page} de {totalPages}
      </span>
      <Button variant="ghost" size="sm" disabled={page === totalPages} onClick={() => onPageChange(page + 1)}>
        Siguiente ›
      </Button>
    </div>
  );
}
