// app/dashboard/page.js
'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '../components/WalletProvider';
import { apiFetch } from '@/lib/client-api';
import DesktopPage, { PageHeader } from '../components/DesktopPage';
import BorderGlow from '../components/reactbits/BorderGlow';
import MagneticButton from '../components/reactbits/MagneticButton';
import CountUp from '../components/reactbits/CountUp';
import { QRCodeSVG } from 'qrcode.react';
import {
  SendIcon, HistoryIcon, ScanIcon, CopyIcon, CheckIcon,
  ArrowUpRight, ArrowDownLeft, RefreshIcon, ArrowRight,
} from '../components/icons';

const CURRENCY_SYMBOLS = { USD: '$', INR: '₹', EUR: '€', NGN: '₦', XRP: '' };
const CURRENCY_NAMES = { USD: 'US Dollar', INR: 'Indian Rupee', EUR: 'Euro', NGN: 'Nigerian Naira', XRP: 'XRP Ledger' };

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatAmount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number.toFixed(2) : '0.00';
}

const quickActions = [
  { label: 'Send', to: '/send', Icon: SendIcon },
  { label: 'Scan', to: '/scan', Icon: ScanIcon },
  { label: 'Activity', to: '/history', Icon: HistoryIcon },
];

export default function Dashboard() {
  const { wallet, loading } = useWallet();
  const router = useRouter();

  const [balance, setBalance] = useState('0.00');
  const [allBalances, setAllBalances] = useState({ USD: '0', INR: '0', EUR: '0', NGN: '0', XRP: '0' });
  const [transactions, setTransactions] = useState([]);
  const [copied, setCopied] = useState(false);
  const [showSeed, setShowSeed] = useState(false);
  const [seedCopied, setSeedCopied] = useState(false);

  const fetchBalance = useCallback(async () => {
    if (!wallet) return;
    try {
      const data = await apiFetch(`/api/demo/wallet?address=${encodeURIComponent(wallet.address)}`);
      const bal = (data.success && data.balances) ? data.balances : wallet.balances;
      if (bal) {
        setAllBalances(bal);
        const base = wallet.baseCurrency || 'USD';
        setBalance(bal[base] || '0');
      }
    } catch (error) {
      if (error?.status !== 401) console.error('Balance refresh failed');
    }
  }, [wallet]);

  const fetchTransactions = useCallback(async () => {
    if (!wallet) return;
    try {
      const data = await apiFetch(`/api/history?address=${encodeURIComponent(wallet.address)}&limit=6`);
      if (data.success && Array.isArray(data.transactions)) setTransactions(data.transactions);
    } catch { /* non-blocking */ }
  }, [wallet]);

  useEffect(() => {
    if (!loading && !wallet) { router.replace('/create'); return; }
    fetchBalance();
    fetchTransactions();

    const refresh = () => { fetchBalance(); fetchTransactions(); };
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    window.addEventListener('focus', refresh);
    window.addEventListener('migo:refresh-balance', refresh);
    document.addEventListener('visibilitychange', onVisible);
    const interval = setInterval(fetchBalance, 15000);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('migo:refresh-balance', refresh);
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(interval);
    };
  }, [loading, wallet, router, fetchBalance, fetchTransactions]);

  const copyAddress = () => {
    if (!wallet?.address) return;
    navigator.clipboard?.writeText(wallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copySeed = () => {
    if (!wallet?.seed) return;
    navigator.clipboard?.writeText(wallet.seed);
    setSeedCopied(true);
    setTimeout(() => setSeedCopied(false), 2000);
  };

  if (loading || !wallet) {
    return (
      <div className="lg:pl-64 min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <p className="text-sm font-mono-num text-[var(--text-faint)] animate-pulse">Loading wallet...</p>
      </div>
    );
  }

  const baseCur = wallet.baseCurrency || 'USD';
  const symbol = CURRENCY_SYMBOLS[baseCur] || '$';

  return (
    <DesktopPage>
      <PageHeader
        eyebrow={wallet.username ? `@${wallet.username}` : 'XRPL Testnet'}
        title={`Welcome back${wallet.displayName || wallet.username ? `, ${wallet.displayName || wallet.username}` : ''}`}
        subtitle="Balances, ledger activity, and instant transfers."
        actions={
          <MagneticButton
            onClick={() => router.push('/send')}
            className="btn-primary px-4 py-2.5 text-sm inline-flex items-center gap-2"
          >
            <SendIcon className="w-4 h-4" />
            Send money
          </MagneticButton>
        }
      />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Balance card */}
          <BorderGlow backgroundColor="#0f1011" borderRadius={22} glowColor="15 80 65" colors={['#ba5539', '#6f8fff', '#a855f7']}>
            <div className="p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Total balance</p>
                <p className="mt-2.5 text-4xl sm:text-5xl font-bold tracking-tight font-mono-num text-[var(--text)]">
                  {symbol}<CountUp value={balance} decimals={2} />
                </p>
                <p className="mt-2 text-xs text-[var(--text-faint)] font-mono-num">
                  {baseCur} settled on XRP Ledger
                </p>
              </div>
              <button
                onClick={() => { fetchBalance(); fetchTransactions(); }}
                className="btn-ghost px-3 py-2 text-xs inline-flex items-center gap-1.5"
                title="Refresh"
              >
                <RefreshIcon className="w-3.5 h-3.5" />
                Refresh
              </button>
            </div>

            <div className="mt-7 grid grid-cols-3 gap-2.5">
              {quickActions.map(({ label, to, Icon }) => (
                <button
                  key={label}
                  onClick={() => router.push(to)}
                  className="group flex flex-col items-start gap-2.5 p-3.5 rounded-xl bg-[var(--surface-2)] ring-1 ring-white/[0.06] hover:ring-[#6f8fff]/40 hover:bg-[#1e2026] transition-all"
                >
                  <span className="w-8 h-8 rounded-lg bg-[var(--fill-strong)] text-[var(--text)] group-hover:text-[var(--agent-text)] flex items-center justify-center transition-colors">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-[var(--text)]">{label}</span>
                </button>
              ))}
            </div>
            </div>
          </BorderGlow>

          {/* Recent activity */}
          <BorderGlow backgroundColor="#0f1011" borderRadius={22} glowColor="225 90 70" colors={['#6f8fff', '#ba5539', '#a855f7']}>
            <div className="overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
              <h2 className="text-sm font-semibold text-[var(--text)]">Recent activity</h2>
              <button
                onClick={() => router.push('/history')}
                className="text-xs font-medium text-[var(--agent-text)] inline-flex items-center gap-1 hover:gap-1.5 transition-all"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {transactions.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm text-[var(--text-muted)]">No transactions recorded yet.</p>
                <button onClick={() => router.push('/send')} className="mt-3 text-xs font-semibold text-[var(--accent-text)]">
                  Send your first payment
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left eyebrow text-[10px] border-b border-[var(--border)]">
                      <th className="font-medium px-6 py-3">Transaction</th>
                      <th className="font-medium px-6 py-3 hidden sm:table-cell">Date</th>
                      <th className="font-medium px-6 py-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {transactions.map((tx, idx) => {
                      const isOut = tx.direction === 'out';
                      const amount = isOut ? tx.amountSent : tx.amountReceived;
                      const cur = tx.currencyReceived || tx.currencySent;
                      const sym = CURRENCY_SYMBOLS[cur] || '';
                      return (
                        <tr key={tx.txHash || idx} className="hover:bg-[var(--fill)] transition-colors">
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-3">
                              <span className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                isOut
                                  ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                                  : 'bg-[var(--agent-soft)] text-[var(--agent-text)]'
                              }`}>
                                {isOut ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                              </span>
                              <div>
                                <p className="font-medium text-[var(--text)]">{tx.label || (isOut ? 'Payment sent' : 'Payment received')}</p>
                                <p className="text-xs text-[var(--text-faint)] sm:hidden font-mono-num">{formatDate(tx.createdAt)}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-3.5 text-xs font-mono-num text-[var(--text-muted)] hidden sm:table-cell">
                            {formatDate(tx.createdAt)}
                          </td>
                          <td className="px-6 py-3.5 text-right font-semibold font-mono-num text-[var(--text)]">
                            {isOut ? '-' : '+'}{sym}{formatAmount(amount)} {cur}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            </div>
          </BorderGlow>
        </div>

        {/* Aside */}
        <aside className="space-y-6">
          {/* Receive */}
          <BorderGlow backgroundColor="#0f1011" borderRadius={22} glowColor="225 90 70" colors={['#6f8fff', '#ba5539', '#a855f7']}>
            <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[var(--text)]">Receive</h2>
              <span className="eyebrow text-[10px]">QR + Address</span>
            </div>
            <div className="flex justify-center">
              <div className="p-3 rounded-xl bg-white">
                <QRCodeSVG value={wallet.address || ''} size={144} level="M" fgColor="#08090a" bgColor="#ffffff" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <code className="flex-1 min-w-0 truncate text-xs font-mono-num text-[var(--text-muted)] bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-3 py-2">
                {wallet.address}
              </code>
              <button onClick={copyAddress} className="btn-ghost px-3 py-2 shrink-0 inline-flex items-center gap-1.5 text-xs">
                {copied ? <CheckIcon className="w-3.5 h-3.5 text-[var(--success)]" /> : <CopyIcon className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            {wallet.seed && (
              <div className="mt-4 pt-3 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setShowSeed((s) => !s)}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
                >
                  {showSeed ? 'Hide testnet seed' : 'Show testnet seed'}
                </button>
                {showSeed && (
                  <div className="mt-2 flex items-center gap-2">
                    <code className="flex-1 min-w-0 truncate text-xs font-mono-num text-[var(--accent-text)] bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-3 py-2">
                      {wallet.seed}
                    </code>
                    <button onClick={copySeed} className="btn-ghost px-3 py-2 shrink-0 text-xs">
                      {seedCopied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                )}
              </div>
            )}
            </div>
          </BorderGlow>

          {/* Balances by currency */}
          <BorderGlow backgroundColor="#0f1011" borderRadius={22} glowColor="225 90 70" colors={['#6f8fff', '#ba5539', '#a855f7']}>
            <div className="p-6">
            <h2 className="text-sm font-semibold text-[var(--text)] mb-4">Balances</h2>
            <div className="space-y-1">
              {Object.keys(CURRENCY_NAMES).map((cur) => {
                const bal = allBalances[cur] || '0';
                const sym = CURRENCY_SYMBOLS[cur] || '';
                return (
                  <div key={cur} className="flex items-center justify-between py-2.5 border-b border-[var(--border)] last:border-b-0">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-[var(--surface-2)] ring-1 ring-white/[0.06] text-[var(--text)] text-[11px] font-mono-num font-bold flex items-center justify-center">
                        {cur.slice(0, 3)}
                      </span>
                      <span className="text-sm text-[var(--text-muted)]">{CURRENCY_NAMES[cur]}</span>
                    </div>
                    <span className="text-sm font-semibold font-mono-num text-[var(--text)]">
                      {cur === 'XRP' ? `${formatAmount(bal)} XRP` : `${sym}${formatAmount(bal)}`}
                    </span>
                  </div>
                );
              })}
            </div>
            </div>
          </BorderGlow>
        </aside>
      </div>
    </DesktopPage>
  );
}
