// app/send-code/page.js
'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '../components/WalletProvider';
import { apiFetch, newIdempotencyKey } from '@/lib/client-api';
import DesktopPage, { PageHeader } from '../components/DesktopPage';
import GlideSelect from '../components/reactbits/GlideSelect';
import { CheckIcon, CopyIcon, LockIcon, ArrowRight } from '../components/icons';

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD', tag: 'US Dollar' },
  { value: 'INR', label: 'INR', tag: 'Indian Rupee' },
  { value: 'EUR', label: 'EUR', tag: 'Euro' },
  { value: 'NGN', label: 'NGN', tag: 'Nigerian Naira' },
];

export default function SendCode() {
  const { wallet, loading: walletLoading } = useWallet();
  const router = useRouter();

  useEffect(() => {
    if (!walletLoading && !wallet) router.replace('/create');
  }, [walletLoading, wallet, router]);

  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [recipientUsername, setRecipientUsername] = useState('');
  const [creating, setCreating] = useState(false);
  const [escrow, setEscrow] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const createKeyRef = useRef(null);

  useEffect(() => {
    createKeyRef.current = newIdempotencyKey();
  }, [amount, currency, recipientUsername]);

  useEffect(() => {
    if (!escrow) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((new Date(escrow.expiresAt) - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [escrow]);

  const handleCreate = async () => {
    setCreating(true);
    setError('');
    try {
      const data = await apiFetch('/api/escrow', {
        method: 'POST',
        body: JSON.stringify({
          amount,
          currency,
          to: recipientUsername.trim() || undefined,
          idempotencyKey: createKeyRef.current || newIdempotencyKey(),
          cancelSeconds: 300,
        }),
      });
      if (data.success) { setEscrow(data); createKeyRef.current = newIdempotencyKey(); }
    } catch (err) {
      setError(err.message || 'Failed to create escrow');
    }
    setCreating(false);
  };

  if (!wallet) return <div className="lg:pl-64 min-h-screen bg-[var(--bg)] flex items-center justify-center text-sm font-mono-num text-[var(--text-faint)]">Loading...</div>;

  if (escrow) {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return (
      <DesktopPage>
        <div className="max-w-md animate-scale-in">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-12 h-12 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
              <LockIcon className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight font-display">Share this code</h1>
              <p className="text-sm text-[var(--text-muted)]">
                {escrow.recipientUsername ? `For @${escrow.recipientUsername}` : 'Anyone with the code can claim'}
              </p>
            </div>
          </div>

          <div className="card p-6 text-center mb-5">
            <p className="font-mono font-bold text-[var(--text)] text-2xl tracking-wider break-all">{escrow.code.replace(/-/g, ' ')}</p>
            <p className="text-[11px] text-[var(--text-faint)] uppercase tracking-wider font-semibold mt-2 mb-4">10 character claim code</p>
            <div className="flex items-center justify-center gap-2 text-sm">
              {timeLeft > 0 ? (
                <span className="text-[var(--text-muted)]">Expires in <span className="font-mono font-semibold text-[var(--text)]">{mins}:{secs.toString().padStart(2, '0')}</span></span>
              ) : (
                <span className="font-semibold text-[var(--text)]">Expired. Refund available in activity</span>
              )}
            </div>
            <p className="text-xl font-bold text-[var(--text)] mt-3">{escrow.displayAmount} {escrow.currency}</p>
          </div>

          <button
            onClick={() => { navigator.clipboard?.writeText(escrow.code); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
            className="btn-ghost w-full py-3 text-sm mb-3 inline-flex items-center justify-center gap-2"
          >
            {copied ? <CheckIcon className="w-4 h-4 text-[var(--accent)]" /> : <CopyIcon className="w-4 h-4" />}
            {copied ? 'Code copied' : 'Copy code'}
          </button>
          <button onClick={() => router.push('/dashboard')} className="btn-primary w-full py-3.5 text-sm">Done</button>
        </div>
      </DesktopPage>
    );
  }

  return (
    <DesktopPage>
      <PageHeader title="Send via code" subtitle="Generate a secure code. Share it with anyone or specify a username." />
      <div className="max-w-md card p-6 space-y-5">
        <div>
          <label className="label block mb-1.5">Recipient username</label>
          <input
            value={recipientUsername}
            onChange={(e) => setRecipientUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase())}
            placeholder="optional, e.g. jayp"
            className="input px-4 py-3 text-sm"
          />
          <p className="text-xs text-[var(--text-faint)] mt-1.5">Leave blank to send to anyone with the code.</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label block mb-1.5">Amount</label>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="50.00" className="input px-4 py-3 text-sm font-semibold" />
          </div>
          <div>
            <label className="label block mb-1.5">Currency</label>
            <GlideSelect
              options={CURRENCY_OPTIONS}
              value={currency}
              onChange={(val) => setCurrency(val)}
              size="md"
              menuWidth={180}
              surfaceColor="#ffffff"
              highlightColor="#f1f3f6"
              accentColor="#6d28d9"
              className="w-full"
            />
          </div>
        </div>
        <p className="text-xs text-[var(--text-faint)]">Funds are held for 5 minutes. If unclaimed, the sender can refund from activity after expiry.</p>
        {error && <p className="text-xs text-[var(--text)] bg-[var(--surface)] border-l-2 border-[var(--accent)] p-3 rounded-r-xl font-semibold">{error}</p>}
        <button onClick={handleCreate} disabled={creating || !amount} className="btn-primary w-full py-3.5 text-sm disabled:opacity-40 inline-flex items-center justify-center gap-2">
          {creating ? 'Creating escrow...' : 'Generate code'}
          {!creating && <ArrowRight className="w-4 h-4" />}
        </button>
      </div>
    </DesktopPage>
  );
}
