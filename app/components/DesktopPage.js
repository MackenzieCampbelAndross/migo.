// app/components/DesktopPage.js
'use client';
import { usePathname } from 'next/navigation';

export default function DesktopPage({ children, className = '' }) {
  const pathname = usePathname();
  return (
    <div className="lg:pl-64 min-h-screen bg-[var(--bg)] text-[var(--text)] relative">
      <div className="relative z-10 pt-14 pb-24 lg:pt-0 lg:pb-12">
        <div
          key={pathname}
          className={`mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12 py-8 lg:py-12 animate-fade-up ${className}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, eyebrow, actions }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)] font-display">{title}</h1>
        {subtitle && <p className="text-sm text-[var(--text-muted)] mt-1.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
