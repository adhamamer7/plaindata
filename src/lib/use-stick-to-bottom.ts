"use client";

import { useCallback, useLayoutEffect, useRef, useState, type WheelEvent } from "react";

const NEAR_BOTTOM = 24; // px

/**
 * Keeps a scroll area at the bottom while content is added, but only if the
 * reader is already there. Any scroll upwards lets go; reaching the bottom pins again.
 */
export function useStickToBottom(...content: unknown[]) {
  const ref = useRef<HTMLDivElement>(null);
  const lastTop = useRef(0);
  const pinnedRef = useRef(true);
  const [pinned, setPinned] = useState(true);

  const update = useCallback((next: boolean) => {
    pinnedRef.current = next;
    setPinned(next);
  }, []);

  const jumpToLatest = useCallback(() => {
    update(true);
    const area = ref.current;
    if (area) area.scrollTop = area.scrollHeight;
  }, [update]);

  useLayoutEffect(() => {
    const area = ref.current;
    if (area && pinnedRef.current) area.scrollTop = area.scrollHeight;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller lists what changes the height
  }, content);

  function onScroll() {
    const area = ref.current;
    if (!area) return;
    const distance = area.scrollHeight - area.scrollTop - area.clientHeight;
    const movedUp = area.scrollTop < lastTop.current;
    lastTop.current = area.scrollTop;
    // A distance of about 0 after moving up means the content got shorter, not that someone scrolled.
    if (movedUp && distance > 2) update(false);
    else if (distance <= NEAR_BOTTOM) update(true);
  }

  function onWheel(event: WheelEvent) {
    const area = ref.current;
    // Lets go before the next token can pull the view back down.
    if (area && event.deltaY < 0 && area.scrollTop > 0) update(false);
  }

  return { ref, pinned, jumpToLatest, scrollProps: { onScroll, onWheel } };
}
