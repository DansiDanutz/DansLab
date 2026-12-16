"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

const PAGE_SIZE = 12;

type Paged<T> = Readonly<{ visible: readonly T[]; total: number; showMore: () => void; showAll: () => void }>;

/** Shows a long list a page at a time. Printing always prints the whole list. */
export function usePaged<T>(items: readonly T[]): Paged<T> {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const showAll = () => setLimit(Number.POSITIVE_INFINITY);

  useEffect(() => {
    // The browser takes its print snapshot right after this event, so render before returning.
    const expandForPrint = () => flushSync(() => setLimit(Number.POSITIVE_INFINITY));
    window.addEventListener("beforeprint", expandForPrint);
    return () => window.removeEventListener("beforeprint", expandForPrint);
  }, []);

  return { visible: items.slice(0, limit), total: items.length, showMore: () => setLimit((shown) => shown + PAGE_SIZE), showAll };
}

export function ShowMore<T>({ visible, total, showMore, showAll }: Paged<T>) {
  const left = total - visible.length;
  if (left <= 0) return null;
  return (
    <div className="th-more">
      <button type="button" className="th-btn" onClick={showMore}>{`Show ${Math.min(PAGE_SIZE, left)} more`}</button>
      <button type="button" className="th-btn" onClick={showAll}>{`Show all ${total}`}</button>
    </div>
  );
}
