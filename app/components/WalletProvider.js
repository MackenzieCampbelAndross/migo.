'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { DEMO_MODE } from '@/lib/client-api';

const WalletContext = createContext(null);
const protectedPaths = ['/dashboard', '/send', '/scan', '/request', '/history', '/split', '/send-code', '/claim'];
const DEMO_WALLET_KEY = 'migo_demo_wallet';

function readSessionWallet() {
  try {
    const raw = sessionStorage.getItem(DEMO_WALLET_KEY);
    const w = raw ? JSON.parse(raw) : null;
    if (w && w.address) {
      return {
        wallet: {
          address: w.address,
          seed: w.seed || null,
          username: w.username || 'migo',
          displayName: w.displayName || 'Migo Wallet',
          baseCurrency: w.baseCurrency || 'USD',
          balances: w.balances || null,
        },
        user: { id: w.address },
        profile: { username: w.username || 'migo', displayName: w.displayName || 'Migo Wallet', baseCurrency: w.baseCurrency || 'USD' },
      };
    }
  } catch { /* ignore */ }
  return { wallet: null, user: null, profile: null };
}

export function WalletProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const isProtected = protectedPaths.some(path => pathname === path || pathname.startsWith(`${path}/`));

  const load = useCallback(() => {
    const { wallet: w, user: u, profile: p } = readSessionWallet();
    setWallet(w);
    setUser(u);
    setProfile(p);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    window.addEventListener('migo:demo-wallet', load);
    return () => window.removeEventListener('migo:demo-wallet', load);
  }, [load]);

  useEffect(() => {
    if (isProtected && !loading && !wallet) {
      router.replace('/create');
    }
  }, [isProtected, loading, wallet, router]);

  const setSessionWallet = useCallback((data) => {
    try {
      sessionStorage.setItem(DEMO_WALLET_KEY, JSON.stringify(data));
    } catch { /* ignore */ }
    load();
  }, [load]);

  const logout = async () => {
    try { sessionStorage.removeItem(DEMO_WALLET_KEY); } catch { /* ignore */ }
    window.dispatchEvent(new Event('migo:demo-wallet'));
    router.replace('/');
  };

  const lock = useCallback(() => {}, []);

  return (
    <WalletContext.Provider value={{ user, profile, wallet, loading, authError: false, demo: DEMO_MODE, refreshUser: load, setSessionWallet, logout, lock }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used within WalletProvider');
  return context;
}
