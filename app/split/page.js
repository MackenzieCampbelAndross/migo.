// app/split/page.js
'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '../components/WalletProvider';
import { apiFetch, newIdempotencyKey } from '@/lib/client-api';
import DesktopPage, { PageHeader } from '../components/DesktopPage';
import GlideSelect from '../components/reactbits/GlideSelect';
import { PlusIcon, CloseIcon, CopyIcon, CheckIcon, ExternalIcon } from '../components/icons';

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD', tag: 'US Dollar' },
  { value: 'INR', label: 'INR', tag: 'Indian Rupee' },
  { value: 'EUR', label: 'EUR', tag: 'Euro' },
  { value: 'NGN', label: 'NGN', tag: 'Nigerian Naira' },
];

export default function Split() {
  const { wallet, loading } = useWallet();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !wallet) router.replace('/create');
  }, [loading, wallet, router]);

  const [totalAmount, setTotalAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [recipients, setRecipients] = useState([{ username: '', amount: '', resolved: null, error: '' }]);
  const [splitMode, setSplitMode] = useState('equal');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [lookingUp, setLookingUp] = useState({});
  const [copiedIdx, setCopiedIdx] = useState(null);
  const splitKeyRef = useRef(newIdempotencyKey());

  useEffect(() => {
    splitKeyRef.current = newIdempotencyKey();
  }, [totalAmount, currency, splitMode, recipients]);

  const lookupUser = async (index) => {
    const username = recipients[index].username.trim().replace(/^@/, '');
    if (!username || username.length < 3) return;
    setLookingUp((prev) => ({ ...prev, [index]: true }));
    try {
      const data = await apiFetch(`/api/user?username=${encodeURIComponent(username)}`);
      const updated = [...recipients];
      if (data.success) {
        updated[index].resolved = data.user;
        updated[index].error = '';
        updated[index].username = data.user.username;
      }
      setRecipients(updated);
    } catch (err) {
      const updated = [...recipients];
      updated[index].resolved = null;
      updated[index].error = err.message || 'User not found';
      setRecipients(updated);
    }
    setLookingUp((prev) => ({ ...prev, [index]: false }));
  };

  const addRecipient = () => {
    if (recipients.length >= 10) return;
    setRecipients([...recipients, { username: '', amount: '', resolved: null, error: '' }]);
  };
  const removeRecipient = (index) => {
    if (recipients.length <= 1) return;
    setRecipients(recipients.filter((_, i) => i !== index));
  };
  const updateRecipient = (index, field, value) => {
    const updated = [...recipients];
    updated[index][field] = value;
    if (field === 'username') { updated[index].resolved = null; updated[index].error = ''; }
    setRecipients(updated);
  };

  const equalAmount = totalAmount && recipients.length > 0 ? (parseFloat(totalAmount) / recipients.length).toFixed(2) : '';
  const computedTotal = splitMode === 'equal' ? totalAmount : recipients.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0).toFixed(2);
  const allResolved = recipients.every((r) => r.resolved);
  const canSend = allResolved && parseFloat(computedTotal) > 0 && !sending;

  const handleSplit = async () => {
    setSending(true);
    setError('');
    try {
      const splits = recipients.map((r) => ({ to: r.username, amount: splitMode === 'equal' ? equalAmount : r.amount }));
      const data = await apiFetch('/api/split', {
        method: 'POST',
        body: JSON.stringify({ currency, idempotencyKey: splitKeyRef.current || newIdempotencyKey(), splits }),
      });
      if (data.success) { setResult(data); splitKeyRef.current = newIdempotencyKey(); }
    } catch (err) {
      setError(err.message || 'Split payment failed');
    }
    setSending(false);
  };

  if (!wallet) return <div className="lg:pl-64 min-h-screen bg-[var(--bg)] flex items-center justify-center text-sm font-mono-num text-[var(--text-faint)]">Loading...</div>;

  if (result) {
    return (
      <DesktopPage>
        <div className="max-w-2xl animate-fade-up">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-12 h-12 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
              <CheckIcon className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight font-display">Split created</h1>
              <p className="text-sm text-[var(--text-muted)]">{result.splitCount} escrows, {result.totalAmount} {result.currency || 'USD'} total</p>
            </div>
          </div>

          <div className="card p-5 mb-6">
            <p className="text-sm text-[var(--text-muted)]">
              {result.codesUnavailable
                ? 'This split was already created. Claim codes are shown only once; unclaimed splits can be refunded from activity after expiry.'
                : 'Share each code with its recipient. They can also see the split under Requests and claim it with the code.'}
            </p>
          </div>

          <div className="space-y-3 mb-6">
            {result.splits.map((s, i) => (
              <div key={i} className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-[var(--surface-2)] text-[var(--text)] font-semibold flex items-center justify-center text-sm">{(s.username || 'R').slice(0, 1).toUpperCase()}</span>
                    <div>
                      <span className="font-semibold text-[var(--text)]">{s.username ? `@${s.username}` : 'Recipient'}</span>
                      {s.displayName && <span className="text-xs text-[var(--text-faint)] ml-2">{s.displayName}</span>}
                    </div>
                  </div>
                  <span className="font-bold text-[var(--text)]">{s.amount} {result.currency || 'USD'}</span>
                </div>
                {s.code && (
                  <div className="flex items-center justify-between bg-[var(--surface)] border border-[var(--border)] rounded-xl px-4 py-3">
                    <div>
                      <p className="text-[10px] uppercase font-semibold text-[var(--text-faint)] tracking-wider">Claim code</p>
                      <code className="text-base font-mono font-bold tracking-wider text-[var(--text)]">{s.code.replace(/-/g, ' ')}</code>
                    </div>
                    <button
                      onClick={() => { navigator.clipboard?.writeText(s.code); setCopiedIdx(i); setTimeout(() => setCopiedIdx(null), 2000); }}
                      className="btn-ghost px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                    >
                      {copiedIdx === i ? <CheckIcon className="w-4 h-4 text-[var(--accent)]" /> : <CopyIcon className="w-4 h-4" />}
                      {copiedIdx === i ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                )}
                {s.status && (
                  <p className="text-xs text-[var(--text-faint)] mt-2">Status: {s.status}{s.expiresAt ? `, expires ${new Date(s.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}</p>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button onClick={() => router.push('/dashboard')} className="btn-primary px-5 py-3 text-sm">Back to dashboard</button>
            <button onClick={() => router.push('/history')} className="btn-ghost px-5 py-3 text-sm inline-flex items-center gap-2">View activity <ExternalIcon className="w-4 h-4" /></button>
          </div>
        </div>
      </DesktopPage>
    );
  }

  return (
    <DesktopPage>
      <PageHeader title="Split payment" subtitle="Split money between several people. Each gets a claim code." />

      <div className="grid lg:grid-cols-5 gap-6 items-start">
        <div className="lg:col-span-3 space-y-6">
          {/* Mode toggle */}
          <div className="inline-flex gap-1 p-1 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
            {[['equal', 'Equal split'], ['custom', 'Custom amounts']].map(([id, label]) => (
              <button key={id} onClick={() => setSplitMode(id)} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${splitMode === id ? 'bg-white text-[var(--accent)] shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text)]'}`}>
                {label}
              </button>
            ))}
          </div>

          {/* Total + currency */}
          <div className="grid sm:grid-cols-3 gap-4">
            {splitMode === 'equal' && (
              <div className="sm:col-span-2">
                <label className="label block mb-1.5">Total amount</label>
                <input type="number" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} placeholder="100" className="input px-4 py-3 text-lg font-semibold" />
              </div>
            )}
            <div className={splitMode === 'equal' ? '' : 'sm:col-span-3'}>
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
          {splitMode === 'equal' && equalAmount && recipients.length > 0 && (
            <p className="text-sm text-[var(--text-muted)]">This is {equalAmount} {currency} each across {recipients.length} {recipients.length === 1 ? 'person' : 'people'}.</p>
          )}

          {/* Recipients */}
          <div className="space-y-3">
            <label className="label block">Recipients</label>
            {recipients.map((r, i) => (
              <div key={i} className="card p-4">
                <div className="flex items-center gap-2">
                  <div className="flex-1 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-faint)] text-sm">@</span>
                    <input
                      value={r.username}
                      onChange={(e) => updateRecipient(i, 'username', e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                      onBlur={() => lookupUser(i)}
                      onKeyDown={(e) => e.key === 'Enter' && lookupUser(i)}
                      placeholder="username"
                      className="input pl-8 pr-3 py-2.5 text-sm"
                    />
                  </div>
                  {splitMode === 'custom' && (
                    <input type="number" value={r.amount} onChange={(e) => updateRecipient(i, 'amount', e.target.value)} placeholder={currency} className="input w-28 px-3 py-2.5 text-sm" />
                  )}
                  {recipients.length > 1 && (
                    <button onClick={() => removeRecipient(i)} className="text-[var(--text-faint)] hover:text-[var(--text)] p-1.5 transition-colors"><CloseIcon className="w-4 h-4" /></button>
                  )}
                </div>
                {lookingUp[i] && <p className="text-xs text-[var(--text-faint)] animate-pulse mt-1.5">Looking up...</p>}
                {r.resolved && (
                  <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] mt-1.5">
                    <CheckIcon className="w-4 h-4 text-[var(--accent)]" />
                    <span className="text-[var(--text)]">{r.resolved.displayName || r.resolved.username}</span>
                    <span className="font-mono">{r.resolved.address.slice(0, 8)}...</span>
                  </div>
                )}
                {r.error && <p className="text-xs text-[var(--text)] font-semibold mt-1.5">{r.error}</p>}
              </div>
            ))}
            <button onClick={addRecipient} disabled={recipients.length >= 10} className="w-full py-3 border border-dashed border-[var(--border-strong)] rounded-xl text-sm font-semibold text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-2">
              <PlusIcon className="w-4 h-4" /> Add recipient
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-2 card p-6 lg:sticky lg:top-8">
          <h2 className="text-sm font-semibold text-[var(--text)] mb-4">Summary</h2>
          <div className="space-y-3">
            <div className="flex justify-between text-sm"><span className="text-[var(--text-muted)]">Total</span><span className="font-bold text-[var(--text)]">{computedTotal || '0'} {currency}</span></div>
            <div className="flex justify-between text-sm"><span className="text-[var(--text-muted)]">Recipients</span><span className="font-medium text-[var(--text)]">{recipients.length}</span></div>
            <div className="flex justify-between text-sm"><span className="text-[var(--text-muted)]">Each gets</span><span className="font-medium text-[var(--text)]">{splitMode === 'equal' ? equalAmount || '0' : 'Custom'} {currency}</span></div>
          </div>
          <hr className="divider my-4" />
          <p className="text-xs text-[var(--text-faint)] mb-4">Each person gets a 10 character claim code. Unclaimed funds can be refunded after expiry.</p>
          {error && <p className="text-xs text-[var(--text)] bg-[var(--surface)] border-l-2 border-[var(--accent)] p-3 rounded-r-xl font-semibold mb-3">{error}</p>}
          <button onClick={handleSplit} disabled={!canSend} className="btn-primary w-full py-3.5 text-sm disabled:opacity-40">
            {sending ? 'Creating escrows...' : `Split ${computedTotal || '0'} ${currency}`}
          </button>
        </div>
      </div>
    </DesktopPage>
  );
}
