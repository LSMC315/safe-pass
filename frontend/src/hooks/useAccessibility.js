import { useEffect, useState } from 'react';

const HIGH_CONTRAST_KEY = 'safepass.a11y.highContrast';
const LARGE_TEXT_KEY = 'safepass.a11y.largeText';

function readStoredFlag(key) {
  try {
    return localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

function writeStoredFlag(key, value) {
  try {
    localStorage.setItem(key, value ? 'true' : 'false');
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function useAccessibility() {
  const [highContrast, setHighContrast] = useState(() =>
    readStoredFlag(HIGH_CONTRAST_KEY)
  );
  const [largeText, setLargeText] = useState(() =>
    readStoredFlag(LARGE_TEXT_KEY)
  );

  useEffect(() => {
    const root = document.documentElement;
    if (highContrast) {
      root.setAttribute('data-contrast', 'high');
    } else {
      root.removeAttribute('data-contrast');
    }
    writeStoredFlag(HIGH_CONTRAST_KEY, highContrast);
  }, [highContrast]);

  useEffect(() => {
    const root = document.documentElement;
    if (largeText) {
      root.setAttribute('data-text-size', 'large');
    } else {
      root.removeAttribute('data-text-size');
    }
    writeStoredFlag(LARGE_TEXT_KEY, largeText);
  }, [largeText]);

  return {
    highContrast,
    largeText,
    toggleHighContrast: () => setHighContrast((prev) => !prev),
    toggleLargeText: () => setLargeText((prev) => !prev),
  };
}
