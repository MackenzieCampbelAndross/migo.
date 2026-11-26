// app/request/page.js
'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '../components/WalletProvider';
import { apiFetch } from '@/lib/client-api';
import { normalizeClaimCode } from '@/lib/claim-code-format';
import DesktopPage, { PageHeader } from '../components/DesktopPage';
import { CheckIcon } from '../components/icons';
import GlideSelect from '../components/reactbits/GlideSelect';

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD', tag: 'US Dollar' },
  { value: 'INR', label: 'INR', tag: 'Indian Rupee' },
  { value: 'EUR', label: 'EUR', tag: 'Euro' },
  { value: 'NGN', label: 'NGN', tag: 'Nigerian Naira' },
];

export default function Request() {
  const { wallet } = useWallet();
  const router = useRouter();
  const [tab, setTab] = useState('claims');
  const [requests, setRequests] = useState([]);
  const [pendingEscrows, setPendingEscrows] = useState([]);
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const [claimingId, setClaimingId] = useState(null);
  const [claimCode, setClaimCode] = useState('');
  const [claimError, setClaimError] = useState('');
  const [claimSuccess, setClaimSuccess] = useState(null);
  const [directCode, setDirectCode] = useState('');
  const [directClaimError, setDirectClaimError] = useState('');
  const [directClaiming, setDirectClaiming] = useState(false);

  const fetchRequests = useCallback(async () => {
    if (!wallet) return;
    try {
      const data = await apiFetch('/api/request');
      if (data.success) setRequests(data.requests);
    } catch { /* handled by state */ }
  }, [wallet]);

  const fetchSplits = useCallback(async () => {
    if (!wallet) return;
    try {
      const data = await apiFetch('/api/escrow');
      if (data.success) setPendingEscrows(data.escrows);
    } catch { /* handled by state */ }
  }, [wallet]);

  useEffect(() => {
    if (!wallet) { router.replace('/create'); return; }
    fetchRequests();
    fetchSplits();
  }, [wallet, router, fetchRequests, fetchSplits]);

  const createRequest = async () => {
    setSending(true);
    setError('');
    try {
      const data = await apiFetch('/api/request', {
        method: 'POST',
        body: JSON.stringify({ to: toAddress.trim(), amount, currency }),
      });
      if (data.success) { setToAddress(''); setAmount(''); setTab('incoming'); fetchRequests(); }
    } catch (err) {
      setError(err.message || 'Failed to create request');
    }
    setSending(false);
  };

  const approveRequest = async (req) => {
    setSending(true);
    setError('');
    try {
      await apiFetch('/api/request', { method: 'PUT', body: JSON.stringify({ requestId: req.id, action: 'approved' }) });
      fetchRequests();
    } catch (err) {
      setError(err.message || 'Failed to process request');
    }
    setSending(false);
  };

  const declineRequest = async (req) => {
    setError('');
    try {
      await apiFetch('/api/request', { method: 'PUT', body: JSON.stringify({ requestId: req.id, action: 'declined' }) });
      fetchRequests();
    } catch (err) {
      setError(err.message || 'Failed to decline request');
    }
  };

  const handleClaim = async (escrow) => {
    setClaimError('');
    setSending(true);
    try {
      const apiUrl = escrow.isSplit ? '/api/split' : '/api/escrow';
      const body = escrow.isSplit ? { escrowId: escrow.id, code: claimCode } : { code: claimCode };
      const data = await apiFetch(apiUrl, { method: 'PUT', body: JSON.stringify(body) });
      if (data.success) {
        setClaimSuccess({ id: escrow.id, amount: data.amount, currency: data.currency, explorerUrl: data.explorerUrl });
        setClaimingId(null); setClaimCode(''); fetchSplits();
      }
    } catch (err) {
      setClaimError(err.message || 'Claim failed');
    }
    setSending(false);
  };

  const handleDirectClaim = async () => {
    setDirectClaimError('');
    setDirectClaiming(true);
    try {
      const data = await apiFetch('/api/escrow', { method: 'PUT', body: JSON.stringify({ code: directCode }) });
      if (data.success) {
        setClaimSuccess({ amount: data.amount, currency: data.currency, explorerUrl: data.explorerUrl });
        setDirectCode(''); fetchSplits();
      }
    } catch (err) {
      setDirectClaimError(err.message || 'Claim failed');
    }
    setDirectClaiming(false);
  };

  if (!wallet) return null;

  const incoming = requests.filter((r) => r.direction === 'incoming' && r.status === 'pending');
  const claimsBadge = pendingEscrows.length;

  const tabs = [
    { id: 'claims', label: 'Claims', count: claimsBadge },
    { id: 'incoming', label: 'Incoming', count: incoming.length },
    { id: 'create', label: 'New request', count: null },
  ];

  return (
    <DesktopPage>
      <PageHeader title="Requests" subtitle="Claim codes, incoming payouts and payment requests." />

      {/* Segmented tabs */}
      <div className="inline-flex gap-1 p-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] mb-8">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2 transition-all ${
              tab === t.id ? 'bg-white text-[var(--accent)] shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {t.label}
            {t.count ? (
              <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${tab === t.id ? 'bg-[var(--accent)] text-white' : 'bg-[var(--surface-2)] text-[var(--text-muted)]'}`}>
                {t.count}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* CLAIMS */}
      {tab === 'claims' && (
        <div className="grid lg:grid-cols-2 gap-6 items-start">
          <div className="space-y-6">
            {claimSuccess && (
              <div className="card p-5 animate-scale-in">
                <div className="flex items-center gap-2">
                  <CheckIcon className="w-5 h-5 text-[var(--accent)]" />
                  <span className="font-semibold text-[var(--text)]">{claimSuccess.amount} {claimSuccess.currency || 'USD'} claimed</span>
                </div>
                <a href={claimSuccess.explorerUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-[var(--accent)] font-medium mt-1 inline-block hover:underline">View on ledger</a>
                <button onClick={() => setClaimSuccess(null)} className="block text-xs text-[var(--text-faint)] mt-2 hover:text-[var(--text)]">Dismiss</button>
              </div>
            )}

            <div className="card p-6">
              <h2 className="text-base font-semibold text-[var(--text)]">Claim by code</h2>
              <p className="text-sm text-[var(--text-muted)] mt-1 mb-4">Enter the 10 character code to receive funds.</p>
              <input
                value={directCode}
                onChange={(e) => setDirectCode(e.target.value.toUpperCase().replace(/[^0-9A-Z-]/g, '').slice(0, 11))}
                placeholder="Enter code"
                maxLength={11}
                autoComplete="off"
                spellCheck={false}
                className="input text-center text-xl font-mono tracking-[0.2em] py-3.5 mb-3"
              />
              {directClaimError && <p className="text-xs text-[var(--text)] font-semibold mb-3">{directClaimError}</p>}
              <button
                onClick={handleDirectClaim}
                disabled={directClaiming || normalizeClaimCode(directCode).length !== 10}
                className="btn-primary w-full py-3.5 text-sm disabled:opacity-40"
              >
                {directClaiming ? 'Claiming...' : 'Claim'}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-faint)]">Pending for you</p>
            {pendingEscrows.length === 0 && (
              <div className="card p-8 text-center text-sm text-[var(--text-muted)]">Nothing waiting to be claimed.</div>
            )}
            {pendingEscrows.map((escrow) => {
              const expired = new Date() > new Date(escrow.expiresAt);
              const isClaiming = claimingId === escrow.id;
              const timeLeft = Math.max(0, Math.floor((new Date(escrow.expiresAt) - Date.now()) / 1000));
              const mins = Math.floor(timeLeft / 60);
              const secs = timeLeft % 60;
              return (
                <div key={escrow.id} className="card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm font-semibold text-[var(--text)]">
                        {escrow.isSplit ? 'Split' : 'Code send'} from <span className="text-[var(--accent)]">@{escrow.senderUsername}</span>
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {expired
                          ? <span className="font-semibold">Expired. Refund available to sender</span>
                          : <>Expires in <span className="font-mono font-semibold text-[var(--text)]">{mins}:{secs.toString().padStart(2, '0')}</span></>}
                      </p>
                    </div>
                    <p className="font-bold text-[var(--text)]">{escrow.amount} <span className="text-xs text-[var(--text-muted)] font-medium">XRP</span></p>
                  </div>

                  {!isClaiming && !expired && (
                    <button onClick={() => { setClaimingId(escrow.id); setClaimCode(''); setClaimError(''); }} className="btn-primary w-full py-3 text-sm">Claim</button>
                  )}

                  {isClaiming && (
                    <div className="mt-3 space-y-3">
                      <input
                        value={claimCode}
                        onChange={(e) => setClaimCode(e.target.value.toUpperCase().replace(/[^0-9A-Z-]/g, '').slice(0, 11))}
                        placeholder="Enter code"
                        maxLength={11}
                        autoComplete="off"
                        spellCheck={false}
                        className="input text-center text-lg font-mono tracking-[0.2em] py-3"
                        autoFocus
                      />
                      {claimError && <p className="text-xs text-[var(--text)] font-semibold">{claimError}</p>}
                      <div className="flex gap-2">
                        <button onClick={() => handleClaim(escrow)} disabled={sending || normalizeClaimCode(claimCode).length !== 10} className="btn-primary flex-1 py-3 text-sm disabled:opacity-40">
                          {sending ? 'Claiming...' : 'Confirm and claim'}
                        </button>
                        <button onClick={() => { setClaimingId(null); setClaimCode(''); setClaimError(''); }} className="btn-ghost px-4 py-3 text-sm">Cancel</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* INCOMING */}
      {tab === 'incoming' && (
        <div className="max-w-2xl space-y-3">
          {incoming.length === 0 && <div className="card p-8 text-center text-sm text-[var(--text-muted)]">No pending requests.</div>}
          {incoming.map((req) => (
            <div key={req.id} className="card p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-mono text-[var(--text-muted)]">{req.fromAddress.slice(0, 12)}...</p>
                <p className="text-xs text-[var(--text-faint)] mt-0.5">is requesting payment</p>
              </div>
              <div className="flex items-center gap-4">
                <p className="font-bold text-[var(--text)]">{req.amount} {req.currency}</p>
                <div className="flex gap-2">
                  <button onClick={() => approveRequest(req)} disabled={sending} className="btn-primary px-4 py-2 text-sm disabled:opacity-40">Approve</button>
                  <button onClick={() => declineRequest(req)} className="btn-ghost px-4 py-2 text-sm">Decline</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE */}
      {tab === 'create' && (
        <div className="max-w-xl card p-6 space-y-5">
          <div>
            <label className="label block mb-1.5">Request from</label>
            <input
              value={toAddress}
              onChange={(e) => setToAddress(e.target.value)}
              placeholder="username or wallet address"
              className="input px-4 py-3 text-sm"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label block mb-1.5">Amount</label>
              <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="100.00" className="input px-4 py-3 text-sm font-semibold" />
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
          {error && <p className="text-xs text-[var(--text)] bg-[var(--surface)] border-l-2 border-[var(--accent)] p-3 rounded-r-xl font-semibold">{error}</p>}
          <button onClick={createRequest} disabled={sending || !toAddress || !amount} className="btn-primary w-full py-3.5 text-sm disabled:opacity-40">
            {sending ? 'Sending...' : 'Send request'}
          </button>
        </div>
      )}
    </DesktopPage>
  );
}
