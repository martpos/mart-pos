"use client";

import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  isLoading?: boolean;
};

export default function PaginationTable({
  currentPage,
  totalPages,
  onPageChange,
  isLoading,
}: PaginationProps) {
  // Evitar renderizar si solo hay una página (opcional)
  if (totalPages <= 1) return null;

  return (
    <Pagination className="mt-4">
      <PaginationContent className="gap-3">
        {/* Botón Anterior */}
        <PaginationItem>
          <Button
            variant="outline"
            size="icon"
            disabled={currentPage === 1 || isLoading}
            onClick={() => onPageChange && onPageChange(currentPage - 1)}
            aria-label="Ir a la página anterior"
            className="h-9 w-9"
          >
            <ChevronLeftIcon size={16} />
          </Button>
        </PaginationItem>

        {/* Texto de información */}
        <PaginationItem>
          <p aria-live="polite" className="text-muted-foreground text-sm">
            Página{" "}
            <span className="text-foreground font-medium">{currentPage}</span>{" "}
            de <span className="text-foreground font-medium">{totalPages}</span>
          </p>
        </PaginationItem>

        {/* Botón Siguiente */}
        <PaginationItem>
          <Button
            variant="outline"
            size="icon"
            disabled={currentPage === totalPages || isLoading}
            onClick={() => onPageChange && onPageChange(currentPage + 1)}
            aria-label="Ir a la página siguiente"
            className="h-9 w-9"
          >
            <ChevronRightIcon size={16} />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
