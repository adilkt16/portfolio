'use client';

import { useState } from 'react';

type ReadingTheme = 'dark' | 'light';

export default function ReadingThemeToggle() {
  const [announced, setAnnounced] = useState<string>('');

  function toggleTheme() {
    const current: ReadingTheme =
      document.documentElement.dataset.writingTheme === 'light' ? 'light' : 'dark';
    const next: ReadingTheme = current === 'light' ? 'dark' : 'light';

    document.documentElement.dataset.writingTheme = next;
    try {
      localStorage.setItem('writing-theme', next);
    } catch {
      // Ignore storage errors (e.g. restricted browsing contexts).
    }
    setAnnounced(next === 'light' ? 'Switched to light paper mode' : 'Switched to dark nocturne mode');
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="group inline-flex items-center gap-2 font-sans text-xs tracking-wide transition-colors focus-visible:outline-none focus-visible:underline underline-offset-4"
      style={{ color: 'var(--paper-muted)' }}
      aria-label="Toggle reading theme between dark nocturne and light paper"
    >
      <span className="theme-toggle-to-light inline-flex items-center gap-2 group-hover:text-[var(--paper-heading)] transition-colors">
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full border"
          style={{ backgroundColor: '#f6f4ef', borderColor: 'rgba(231, 243, 255, 0.35)' }}
        />
        Paper
      </span>
      <span className="theme-toggle-to-dark items-center gap-2 group-hover:text-[var(--paper-heading)] transition-colors">
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full border"
          style={{ backgroundColor: '#05080d', borderColor: 'rgba(20, 27, 34, 0.35)' }}
        />
        Nocturne
      </span>
      <span className="sr-only" aria-live="polite">
        {announced}
      </span>
    </button>
  );
}

