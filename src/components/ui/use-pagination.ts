"use client";

import { useEffect, useRef, useState } from "react";

export function usePagination<T>(
  items: readonly T[],
  pageSize: number,
  focusId: string,
  resetKey?: string,
) {
  const [requested, setRequested] = useState(1);
  const previousKey = useRef(resetKey);
  const previousItems = useRef<readonly T[]>(items);
  const listChanged =
    items.length !== previousItems.current.length ||
    items.some((item, index) => item !== previousItems.current[index]);
  const reset = previousKey.current !== resetKey;
  if (reset) previousKey.current = resetKey;
  if (listChanged) previousItems.current = items;
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const page =
    reset || (listChanged && requested <= totalPages)
      ? 1
      : Math.min(requested, totalPages);
  useEffect(() => {
    if (page !== requested) setRequested(page);
  }, [page, requested]);
  function setPage(next: number) {
    setRequested(Math.max(1, Math.min(next, totalPages)));
    requestAnimationFrame(() => {
      const target = document.getElementById(focusId);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      });
    });
  }
  return {
    page,
    total: items.length,
    visibleItems: items.slice((page - 1) * pageSize, page * pageSize),
    setPage,
  };
}
