'use client'

// Switches data-theme on <html> and remembers the choice (read before first paint in app/layout.tsx).
export function ThemeToggle() {
  return (
    <button
      type="button"
      aria-label="Switch light or dark theme"
      onClick={() => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
        document.documentElement.setAttribute('data-theme', next)
        try {
          localStorage.setItem('theme', next)
        } catch {}
      }}
      className="inline-flex size-9 items-center justify-center rounded-full text-muted hover:bg-hover-tint hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
      </svg>
    </button>
  )
}
