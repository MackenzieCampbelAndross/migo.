'use client';

export default function OfflinePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-[var(--bg)] text-[var(--text)]">
      <div className="w-16 h-16 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--text)] mb-5">
        <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <path d="M18.364 5.636a9 9 0 0 1 0 12.728m-12.728 0a9 9 0 0 1 0-12.728m10.607 2.121a6 6 0 0 1 0 8.485m-8.485 0a6 6 0 0 1 0-8.485m5.657 2.121a2 2 0 0 1 0 2.828m-2.828 0a2 2 0 0 1 0-2.828" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-[var(--text)] mb-2 font-display">You are offline</h1>
      <p className="text-[var(--text-muted)] text-sm mb-7 max-w-xs leading-relaxed">
        Check your internet connection and try again. Migo needs a connection to process payments.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="btn-primary px-8 py-3 text-sm"
      >
        Try again
      </button>
    </div>
  );
}
