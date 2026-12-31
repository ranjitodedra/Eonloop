import { type RefObject, useEffect, useState } from "react";

function measureHeight(element: HTMLElement): number {
  return Math.ceil(element.getBoundingClientRect().height);
}

export function useStickyHeaderOffset(
  headerRef: RefObject<HTMLElement | null>,
  remeasureKey?: unknown,
): number {
  const [offsetPx, setOffsetPx] = useState(0);

  useEffect(() => {
    const header = headerRef.current;
    if (!header || typeof ResizeObserver === "undefined") {
      setOffsetPx(0);
      return;
    }

    const sync = () => {
      setOffsetPx(measureHeight(header));
    };

    const observer = new ResizeObserver(() => {
      sync();
    });

    sync();
    observer.observe(header);
    return () => observer.disconnect();
  }, [headerRef, remeasureKey]);

  return offsetPx;
}