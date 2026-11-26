// app/components/AppNav.js
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { useWallet } from './WalletProvider';
import Logo from './Logo';
import {
  DashboardIcon, SendIcon, HistoryIcon, ScanIcon,
} from './icons';

const items = [
  { href: '/dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { href: '/send', label: 'Send', Icon: SendIcon },
  { href: '/history', label: 'Activity', Icon: HistoryIcon },
  { href: '/scan', label: 'Scan', Icon: ScanIcon },
];

export function isPublicRoute(pathname) {
  return pathname === '/' || pathname === '/create' || pathname === '/login' || (pathname || '').startsWith('/auth');
}

export default function AppNav() {
  const pathname = usePathname();
  const { wallet, logout } = useWallet();

  if (isPublicRoute(pathname)) return null;

  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] z-40">
        <div className="px-6 h-20 flex items-center justify-between border-b border-[var(--border)]">
          <Link href="/dashboard"><Logo /></Link>
          <span className="eyebrow text-[10px] px-2 py-0.5 rounded-full bg-[var(--agent-soft)] text-[var(--agent-text)] ring-1 ring-[#6f8fff]/25">
            Testnet
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          {items.map(({ href, label, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`relative group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'text-[var(--text)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="desktop-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[var(--surface-2)] ring-1 ring-white/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                  />
                )}
                <Icon className={`relative z-10 w-4 h-4 ${active ? 'text-[var(--agent-text)]' : 'text-[var(--text-faint)] group-hover:text-[var(--text)]'}`} />
                <span className="relative z-10">{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-[var(--border)]">
          <div className="flex items-center gap-3 px-3 py-2">
            <span className="w-9 h-9 rounded-full bg-[var(--surface-2)] ring-1 ring-white/[0.1] text-[var(--text)] font-semibold flex items-center justify-center text-sm">
              {(wallet?.displayName || wallet?.username || 'M').slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[var(--text)] truncate">{wallet?.displayName || wallet?.username || 'Account'}</p>
              <p className="text-xs font-mono-num text-[var(--text-faint)] truncate">{wallet?.username ? `@${wallet.username}` : 'XRPL Testnet'}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="mt-1.5 w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--fill)] hover:text-[var(--text)] transition-colors"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-40 bg-[var(--bg)]/85 backdrop-blur-md border-b border-[var(--border)]">
        <div className="h-14 px-4 flex items-center justify-between">
          <Link href="/dashboard"><Logo size="sm" /></Link>
          <div className="flex items-center gap-3">
            <span className="eyebrow text-[10px] px-2 py-0.5 rounded-full bg-[var(--agent-soft)] text-[var(--agent-text)]">
              Testnet
            </span>
            <button onClick={logout} className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]">
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom dock */}
      <nav className="lg:hidden fixed bottom-3 inset-x-4 z-40 safe-bottom">
        <div className="mx-auto max-w-md grid grid-cols-4 gap-1 p-1.5 rounded-2xl bg-[var(--surface)]/95 backdrop-blur-md ring-1 ring-white/[0.1] shadow-[var(--shadow-pop)]">
          {items.map(({ href, label, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex flex-col items-center justify-center gap-1 py-2 rounded-xl text-[11px] font-medium transition-colors ${
                  active ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[var(--surface-2)] ring-1 ring-white/[0.1]"
                  />
                )}
                <Icon className={`relative z-10 w-4 h-4 ${active ? 'text-[var(--agent-text)]' : 'text-[var(--text-faint)]'}`} />
                <span className="relative z-10">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
