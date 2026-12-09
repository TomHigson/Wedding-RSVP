export type AutoScrollLockListener = (locked: boolean) => void;

export interface AutoScrollLockController {
  isLocked: () => boolean;
  subscribe: (listener: AutoScrollLockListener) => () => void;
  lock: () => void;
  unlock: () => void;
}

/**
 * During an auto-scroll to the top of the page, `scrollY` only ever moves
 * upward (decreases toward 0). We only release the lock once the page scrolls
 * downward beyond a tiny jitter threshold — which guarantees an actual human
 * scroll and can never fire prematurely from `scrollend`, DOM height clamping,
 * or trackpad inertia during an upward reset.
 */
export function shouldReleaseOnScrollPosition(
  currentScrollY: number,
  minScrollYSeen: number,
  thresholdPx = 4
): boolean {
  return currentScrollY > minScrollYSeen + thresholdPx;
}

/**
 * Pure, testable pub/sub lock flag used to hold scroll-triggered character
 * vignettes in their `before` state during programmatic scroll-to-top resets.
 */
export function createAutoScrollLock(): AutoScrollLockController {
  let locked = false;
  const listeners = new Set<AutoScrollLockListener>();

  const notify = () => {
    for (const listener of listeners) {
      listener(locked);
    }
  };

  return {
    isLocked: () => locked,
    subscribe: (listener: AutoScrollLockListener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    lock: () => {
      if (locked) return;
      locked = true;
      notify();
    },
    unlock: () => {
      if (!locked) return;
      locked = false;
      notify();
    },
  };
}

export const autoScrollLock = createAutoScrollLock();

let activeCleanup: (() => void) | null = null;

function clearActiveAutoScrollWatchers(): void {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
}

/**
 * Locks character vignettes immediately (for example, right before a React view
 * switch) so newly mounted scenes initialise in `before` even before layout
 * settles and `scrollToTopLocked` begins scrolling.
 */
export function engageAutoScrollLock(): void {
  clearActiveAutoScrollWatchers();
  autoScrollLock.lock();
}

/**
 * Programmatically scrolls the window to the top while holding character
 * vignettes locked in their `before` state for the entire upward reset,
 * releasing only once actual downward human scrolling begins.
 */
export function scrollToTopLocked(behavior: ScrollBehavior = 'auto'): void {
  if (typeof window === 'undefined') return;

  clearActiveAutoScrollWatchers();
  autoScrollLock.lock();

  let minScrollY = window.scrollY;
  window.scrollTo({ top: 0, behavior });
  if (window.scrollY < minScrollY) {
    minScrollY = window.scrollY;
  }

  let finished = false;

  const cleanup = () => {
    window.removeEventListener('scroll', handleScroll, true);
  };

  const releaseNow = () => {
    if (finished) return;
    finished = true;
    cleanup();
    if (activeCleanup === cleanup) {
      activeCleanup = null;
    }
    autoScrollLock.unlock();
  };

  // Capture-phase scroll listener runs BEFORE CharacterScene's bubble-phase
  // listener, so the very first downward human scroll unlocks cleanly and
  // lets CharacterScene evaluate normally on that same interaction.
  const handleScroll = () => {
    const currentY = window.scrollY;
    if (currentY < minScrollY) {
      minScrollY = currentY;
      return;
    }
    if (shouldReleaseOnScrollPosition(currentY, minScrollY)) {
      releaseNow();
    }
  };

  activeCleanup = cleanup;
  window.addEventListener('scroll', handleScroll, {
    passive: true,
    capture: true,
  });
}
