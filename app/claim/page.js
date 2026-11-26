// app/claim/page.js
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '../components/WalletProvider';
import { apiFetch } from '@/lib/client-api';
import { normalizeClaimCode } from '@/lib/claim-code-format';
import DesktopPage, { PageHeader } from '../components/DesktopPage';
import { CheckIcon, ExternalIcon, ArrowRight } from '../components/icons';

export default function Claim() {
  const router = useRouter();
  const { wallet, loading } = useWallet();
  const [code, setCode] = useState('');
  const [claiming, setClaiming] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const codeComplete = normalizeClaimCode(code).length === 10;

  const handleClaim = async () => {
    setClaiming(true);
    setError('');
    try {
      const data = await apiFetch('/api/escrow', { method: 'PUT', body: JSON.stringify({ code }) });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to claim');
    }
    setClaiming(false);
  };

  if (loading) {
    return <div className="lg:pl-64 min-h-screen bg-[var(--bg)] flex items-center justify-center text-sm font-mono-num text-[var(--text-faint)]">Loading...</div>;
  }

  if (!wallet) {
    return (
      <DesktopPage>
        <div className="max-w-md card p-8 text-center">
          <p className="text-sm text-[var(--text-muted)] mb-5">Create or import a wallet before claiming funds.</p>
          <button onClick={() => router.push('/create')} className="btn-primary w-full py-3.5 text-sm inline-flex items-center justify-center gap-2">
            Go to wallet setup <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </DesktopPage>
    );
  }

  if (result) {
    return (
      <DesktopPage>
        <div className="max-w-md animate-scale-in">
          <div className="flex items-center gap-3 mb-6">
            <span className="w-12 h-12 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
              <CheckIcon className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight font-display">Funds claimed</h1>
              <p className="text-sm text-[var(--text-muted)]">{result.amount} {result.currency || 'USD'} received</p>
            </div>
          </div>
          {result.explorerUrl && (
            <a href={result.explorerUrl} target="_blank" rel="noopener noreferrer" className="card p-4 flex items-center justify-between text-sm font-medium text-[var(--text)] hover:border-[var(--accent)] transition-colors">
              View on ledger <ExternalIcon className="w-4 h-4 text-[var(--accent)]" />
            </a>
          )}
          <button onClick={() => router.push('/dashboard')} className="btn-primary w-full mt-5 py-3.5 text-sm">Go to dashboard</button>
        </div>
      </DesktopPage>
    );
  }

  return (
    <DesktopPage>
      <PageHeader title="Claim funds" subtitle="Enter the 10 character code to receive funds." />
      <div className="max-w-md card p-6 space-y-4">
        <div>
          <label className="label block mb-1.5">Claim code</label>
          <input
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^0-9A-Z-]/g, '').slice(0, 11))}
            placeholder="Enter code"
            maxLength={11}
            autoComplete="off"
            spellCheck={false}
            className="input text-center font-mono text-xl font-bold tracking-[0.2em] py-3.5"
          />
        </div>
        {error && <p className="text-xs text-[var(--text)] bg-[var(--surface)] border-l-2 border-[var(--accent)] p-3 rounded-r-xl font-semibold">{error}</p>}
        <button onClick={handleClaim} disabled={claiming || !codeComplete} className="btn-primary w-full py-3.5 text-sm disabled:opacity-40">
          {claiming ? 'Claiming...' : 'Claim funds'}
        </button>
        <p className="text-xs text-[var(--text-faint)] leading-relaxed">Claim codes are valid on the XRPL testnet. Never share a wallet seed.</p>
      </div>
    </DesktopPage>
  );
}
