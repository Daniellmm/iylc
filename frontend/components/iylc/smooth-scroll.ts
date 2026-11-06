import type Lenis from 'lenis';

// The page's Lenis instance, for code that scrolls programmatically (Back to top, the header logo).
// Null before SmoothScroll mounts, or when it isn't on the page, so callers fall back to window.scrollTo.
let current: Lenis | null = null;

export const setLenis = (lenis: Lenis | null) => {
  current = lenis;
};

export const getLenis = () => current;
