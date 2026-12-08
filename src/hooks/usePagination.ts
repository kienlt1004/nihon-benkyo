import { useEffect, useMemo, useState } from "react";

export interface PaginationResult<T> {
  totalPages: number;
  safePage: number;
  pageItems: T[];
}

export function computePagination<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number
): PaginationResult<T> {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safeSize));
  const safePage = Math.min(Math.max(1, requestedPage), totalPages);
  const start = (safePage - 1) * safeSize;
  return {
    totalPages,
    safePage,
    pageItems: items.slice(start, start + safeSize),
  };
}

export function usePagination<T>(
  items: readonly T[],
  pageSize: number,
  resetDeps: readonly unknown[] = []
) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, resetDeps);

  const { totalPages, safePage, pageItems } = useMemo(
    () => computePagination(items, page, pageSize),
    [items, page, pageSize]
  );

  const goPrev = (scrollTop = false) => {
    setPage((p) => Math.max(1, p - 1));
    if (scrollTop && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goNext = (scrollTop = false) => {
    setPage((p) => Math.min(totalPages, p + 1));
    if (scrollTop && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return {
    page: safePage,
    setPage,
    totalPages,
    pageItems,
    goPrev,
    goNext,
  };
}
