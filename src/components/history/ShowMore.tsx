"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";

const PAGE_SIZE = 12;

type Paged<T> = Readonly<{ visible: readonly T[]; total: number; showMore: () => void; showAll: () => void }>;

/** True while the browser prints. It takes its snapshot right after beforeprint, so render at once. */
function usePrinting(): boolean {
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  return printing;
}

/** Shows a long list a page at a time; a new `filterKey` starts again from the first page. */
export function usePaged<T>(items: readonly T[], filterKey: string): Paged<T> {
  const [shown, setShown] = useState({ filterKey, limit: PAGE_SIZE });
  const printing = usePrinting();
  // Adjusted while rendering, so a new filter never shows the old length for a moment.
  if (shown.filterKey !== filterKey) setShown({ filterKey, limit: PAGE_SIZE });
  const limit = shown.filterKey === filterKey ? shown.limit : PAGE_SIZE;

  return {
    visible: printing ? items : items.slice(0, limit),
    total: items.length,
    showMore: () => setShown({ filterKey, limit: limit + PAGE_SIZE }),
    showAll: () => setShown({ filterKey, limit: Number.POSITIVE_INFINITY }),
  };
}

/** Goes last inside the list it extends. */
export function ShowMore<T>({ visible, total, showMore, showAll }: Paged<T>) {
  const left = total - visible.length;
  if (left <= 0) return null;

  // Continue from the first new item: the pressed button may be gone, and focus would fall back
  // to the top of the page.
  const revealWith = (reveal: () => void) => (event: MouseEvent<HTMLButtonElement>) => {
    const list = event.currentTarget.parentElement?.parentElement;
    flushSync(reveal);
    const firstNew = list?.children[visible.length];
    if (!(firstNew instanceof HTMLElement)) return;
    firstNew.tabIndex = -1;
    firstNew.focus({ preventScroll: true });
  };

  return (
    <div className="th-more">
      <button type="button" className="th-btn" onClick={revealWith(showMore)}>{`Show ${Math.min(PAGE_SIZE, left)} more`}</button>
      <button type="button" className="th-btn" onClick={revealWith(showAll)}>{`Show all ${total}`}</button>
    </div>
  );
}
