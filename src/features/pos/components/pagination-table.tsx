"use client";

import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation("app-common");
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
            aria-label={t("pagination.previousAria", {
              defaultValue: "Go to previous page",
            })}
            className="h-9 w-9"
          >
            <ChevronLeftIcon size={16} />
          </Button>
        </PaginationItem>

        {/* Texto de información */}
        <PaginationItem>
          <p aria-live="polite" className="text-muted-foreground text-sm">
            {t("pagination.page", { defaultValue: "Page" })}{" "}
            <span className="text-foreground font-medium">{currentPage}</span>{" "}
            {t("pagination.of", { defaultValue: "of" })}{" "}
            <span className="text-foreground font-medium">{totalPages}</span>
          </p>
        </PaginationItem>

        {/* Botón Siguiente */}
        <PaginationItem>
          <Button
            variant="outline"
            size="icon"
            disabled={currentPage === totalPages || isLoading}
            onClick={() => onPageChange && onPageChange(currentPage + 1)}
            aria-label={t("pagination.nextAria", {
              defaultValue: "Go to next page",
            })}
            className="h-9 w-9"
          >
            <ChevronRightIcon size={16} />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
