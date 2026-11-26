// app/history/page.js
'use client';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '../components/WalletProvider';
import { apiFetch } from '@/lib/client-api';
import DesktopPage, { PageHeader } from '../components/DesktopPage';
import BorderGlow from '../components/reactbits/BorderGlow';
import { ArrowUpRight, ArrowDownLeft, ExternalIcon, ArrowRight, RefreshIcon } from '../components/icons';

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

function formatAmount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number.toFixed(2) : '0.00';
}

export default function History() {
  const { wallet, loading } = useWallet();
  const router = useRouter();
  const [transactions, setTransactions] = useState([]);
  const [requestLoading, setRequestLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = useCallback(async () => {
    if (!wallet) return;
    setRequestLoading(true);
    setError('');
    try {
      const data = await apiFetch(`/api/history?address=${encodeURIComponent(wallet.address)}`);
      if (data.success) setTransactions(data.transactions || []);
    } catch (err) {
      setError(err.message || 'Unable to load transactions');
    }
    setRequestLoading(false);
  }, [wallet]);

  useEffect(() => {
    if (!loading && !wallet) { router.replace('/create'); return; }
    if (wallet) fetchHistory();
  }, [loading, wallet, router, fetchHistory]);

  if (loading) {
    return (
      <div className="lg:pl-64 min-h-screen bg-[var(--bg)] flex items-center justify-center text-sm font-mono-num text-[var(--text-faint)]">
        Loading...
      </div>
    );
  }
  if (!wallet) return null;

  return (
    <DesktopPage>
      <PageHeader
        eyebrow="Ledger log"
        title="Activity"
        subtitle="Every settlement recorded on the XRP Ledger."
        actions={
          <button onClick={fetchHistory} className="btn-ghost px-3.5 py-2 text-xs inline-flex items-center gap-1.5">
            <RefreshIcon className="w-3.5 h-3.5" />
            Refresh
          </button>
        }
      />

      {error && (
        <p role="alert" className="text-xs text-[var(--text)] bg-[var(--accent-soft)] border-l-2 border-[var(--accent)] p-3.5 rounded-r-xl font-medium mb-6">
          {error}
        </p>
      )}

      {requestLoading ? (
        <BorderGlow backgroundColor="#0f1011" borderRadius={22} glowColor="225 90 70" colors={['#6f8fff', '#ba5539', '#a855f7']}>
          <div className="p-10 text-center text-sm font-mono-num text-[var(--text-faint)] animate-pulse">
            Loading ledger transactions...
          </div>
        </BorderGlow>
      ) : transactions.length === 0 ? (
        <BorderGlow backgroundColor="#0f1011" borderRadius={22} glowColor="225 90 70" colors={['#6f8fff', '#ba5539', '#a855f7']}>
          <div className="p-12 text-center">
            <p className="text-sm text-[var(--text-muted)]">No transactions recorded yet.</p>
            <button onClick={() => router.push('/send')} className="btn-primary mt-5 px-5 py-2.5 text-sm inline-flex items-center gap-2">
              Send money <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </BorderGlow>
      ) : (
        <BorderGlow backgroundColor="#0f1011" borderRadius={22} glowColor="225 90 70" colors={['#6f8fff', '#ba5539', '#a855f7']}>
          <div className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left eyebrow text-[10px] border-b border-[var(--border)]">
                  <th className="font-medium px-6 py-3.5">Type</th>
                  <th className="font-medium px-6 py-3.5 hidden md:table-cell">Date</th>
                  <th className="font-medium px-6 py-3.5 hidden sm:table-cell">Counterparty</th>
                  <th className="font-medium px-6 py-3.5 text-right">Amount</th>
                  <th className="font-medium px-6 py-3.5 text-right">Ledger</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {transactions.map((tx, idx) => {
                  const isOut = tx.direction === 'out';
                  const amount = isOut ? tx.amountSent : tx.amountReceived;
                  const cur = isOut ? tx.currencySent : tx.currencyReceived;
                  const counterparty = isOut ? tx.receiver : tx.sender;
                  return (
                    <tr key={tx.txHash || idx} className="hover:bg-[var(--fill)] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isOut
                              ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                              : 'bg-[var(--agent-soft)] text-[var(--agent-text)]'
                          }`}>
                            {isOut ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                          </span>
                          <div>
                            <p className="font-medium text-[var(--text)]">{isOut ? 'Sent' : 'Received'}</p>
                            <p className="text-xs font-mono-num text-[var(--text-faint)] md:hidden">{formatDate(tx.createdAt)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-mono-num text-[var(--text-muted)] hidden md:table-cell">
                        {formatDate(tx.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-xs font-mono-num text-[var(--text-muted)] hidden sm:table-cell">
                        {counterparty ? `${counterparty.slice(0, 10)}...${counterparty.slice(-4)}` : 'XRPL'}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold font-mono-num text-[var(--text)]">
                        {isOut ? '-' : '+'}{formatAmount(amount)} {cur}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {tx.explorerUrl && (
                          <a
                            href={tx.explorerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-mono-num text-[var(--agent-text)] hover:underline"
                          >
                            Explorer <ExternalIcon className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </div>
        </BorderGlow>
      )}
    </DesktopPage>
  );
}
