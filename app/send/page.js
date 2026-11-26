// app/send/page.js
'use client';
import { Suspense, useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useWallet } from '../components/WalletProvider';
import { apiFetch, newIdempotencyKey } from '@/lib/client-api';
import DesktopPage, { PageHeader } from '../components/DesktopPage';
import GlideSelect from '../components/reactbits/GlideSelect';
import BorderGlow from '../components/reactbits/BorderGlow';
import SlideCommit from '../components/reactbits/SlideCommit';
import SpecularButton from '../components/reactbits/SpecularButton';
import { ArrowRight, CheckIcon, ExternalIcon } from '../components/icons';

const CURRENCIES = [
  { value: 'USD', label: 'USD', tag: 'US Dollar' },
  { value: 'INR', label: 'INR', tag: 'Indian Rupee' },
  { value: 'EUR', label: 'EUR', tag: 'Euro' },
  { value: 'NGN', label: 'NGN', tag: 'Nigerian Naira' },
];

function SendInner() {
  const { wallet, loading: walletLoading } = useWallet();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!walletLoading && !wallet) router.replace('/create');
  }, [walletLoading, wallet, router]);

  const [dest, setDest] = useState(searchParams.get('to') || '');
  const [amount, setAmount] = useState(searchParams.get('amount') || '');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState(searchParams.get('currency') || 'INR');
  const [rate, setRate] = useState(null);
  const [checking, setChecking] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');
  const sendKeyRef = useRef(null);

  useEffect(() => {
    sendKeyRef.current = newIdempotencyKey();
  }, [dest, amount, fromCurrency, toCurrency]);

  const validateRecipient = () => {
    const value = dest.trim();
    if (!value) return;
    if (!value.startsWith('r')) {
      setError('Enter a valid XRPL r-address (username lookup requires a database).');
    } else {
      setError('');
    }
  };

  const checkRate = async () => {
    if (!wallet?.address) return;
    setError('');
    setChecking(true);
    try {
      const data = await apiFetch(
        `/api/payment?senderAddress=${encodeURIComponent(wallet.address)}&fromCurrency=${fromCurrency}&toCurrency=${toCurrency}&amount=${encodeURIComponent(amount)}&recipient=${encodeURIComponent(dest.trim())}`
      );
      setRate(data);
    } catch (err) {
      setError(err.message || 'Failed to get quote');
    } finally {
      setChecking(false);
    }
  };

  const handleSend = async () => {
    setError('');
    try {
      const data = await apiFetch('/api/payment', {
        method: 'POST',
        body: JSON.stringify({
          seed: wallet?.seed,
          to: dest.trim(),
          amount,
          fromCurrency,
          toCurrency,
          idempotencyKey: sendKeyRef.current || newIdempotencyKey(),
        }),
      });
      setReceipt(data);
      sendKeyRef.current = newIdempotencyKey();
      window.dispatchEvent(new Event('migo:refresh-balance'));
      return data;
    } catch (err) {
      if (err.status && !/being processed/i.test(err.message || '')) sendKeyRef.current = newIdempotencyKey();
      setError(err.message || 'Payment failed');
      throw err;
    }
  };

  if (walletLoading || !wallet) {
    return (
      <div className="lg:pl-64 min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <p className="text-sm font-mono-num text-[var(--text-faint)] animate-pulse">Loading...</p>
      </div>
    );
  }

  if (receipt) {
    return (
      <DesktopPage>
        <BorderGlow backgroundColor="#0f1011" borderRadius={22} glowColor="225 90 70" colors={['#6f8fff', '#4cc38a', '#ba5539']} className="max-w-xl">
          <div className="p-7 animate-scale-in">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-full bg-[var(--agent-soft)] text-[var(--agent-text)] ring-1 ring-[#6f8fff]/30 flex items-center justify-center">
              <CheckIcon className="w-5 h-5" />
            </span>
            <div>
              <p className="eyebrow text-[var(--success)]">Confirmed</p>
              <h1 className="text-2xl font-bold tracking-tight font-display">Payment sent</h1>
            </div>
          </div>

          <div className="card-subtle mt-6 p-5 space-y-3">
            <Row label="You sent" value={`${receipt.amountSent} ${receipt.currencySent}`} />
            <Row label="They received" value={`${receipt.amountReceived} ${receipt.currencyReceived}`} strong />
            <Row label="Rate" value={`1 ${receipt.currencySent} = ${receipt.effectiveRate} ${receipt.currencyReceived}`} />
            <Row label="Network fee" value={receipt.fee} />
            <hr className="divider" />
            <a
              href={receipt.explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-mono-num font-semibold text-[var(--agent-text)] hover:underline"
            >
              View on XRPL explorer <ExternalIcon className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="flex flex-wrap gap-3 mt-6">
            <button onClick={() => router.push('/dashboard')} className="btn-ghost px-5 py-3 text-sm">
              Back to dashboard
            </button>
            <SpecularButton
              size="sm"
              radius={999}
              tint="#ba5539"
              tintOpacity={0.9}
              textColor="#ffffff"
              lineColor="#ffffff"
              baseColor="#7a3420"
              onClick={() => { setReceipt(null); setRate(null); setDest(''); setAmount(''); }}
            >
              Send another <ArrowRight className="w-4 h-4" />
            </SpecularButton>
          </div>
          </div>
        </BorderGlow>
      </DesktopPage>
    );
  }

  return (
    <DesktopPage>
      <PageHeader
        eyebrow="Cross-border transfer"
        title="Send money"
        subtitle="Dry-run a live quote, then slide to settle on the XRP Ledger in 3 seconds."
      />

      <div className="grid lg:grid-cols-5 gap-6 items-start">
        <BorderGlow backgroundColor="#0f1011" borderRadius={22} glowColor="15 80 65" colors={['#ba5539', '#6f8fff', '#a855f7']} className="lg:col-span-3">
          <div className="p-6 space-y-5">
          <div>
            <label className="label block mb-1.5">Recipient XRPL address</label>
            <input
              value={dest}
              onChange={(e) => { setDest(e.target.value); setRate(null); }}
              onBlur={validateRecipient}
              placeholder="r..."
              className="input px-4 py-3 text-sm font-mono-num"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label block mb-1.5">You send</label>
              <div className="flex items-stretch gap-2">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => { setAmount(e.target.value); setRate(null); }}
                  placeholder="10.00"
                  className="input px-4 py-2.5 text-sm font-mono-num font-semibold"
                />
                <div className="w-28 shrink-0">
                  <GlideSelect
                    options={CURRENCIES}
                    value={fromCurrency}
                    onChange={(val) => { setFromCurrency(val); setRate(null); }}
                    size="md"
                    menuWidth={180}
                    surfaceColor="#1a1b1e"
                    highlightColor="#27292e"
                    textColor="#f5f4fa"
                    accentColor="#ba5539"
                    className="w-full h-full"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="label block mb-1.5">They receive</label>
              <GlideSelect
                options={CURRENCIES}
                value={toCurrency}
                onChange={(val) => { setToCurrency(val); setRate(null); }}
                size="md"
                menuWidth={180}
                surfaceColor="#1a1b1e"
                highlightColor="#27292e"
                textColor="#f5f4fa"
                accentColor="#6f8fff"
                className="w-full"
              />
            </div>
          </div>

          {!rate && (
            <button
              onClick={checkRate}
              disabled={!amount || !dest || checking}
              className="btn-ghost w-full py-3 text-sm font-semibold disabled:opacity-45"
            >
              {checking ? 'Simulating quote on XRPL...' : 'Check live quote'}
            </button>
          )}

          {error && (
            <p role="alert" className="text-xs text-[var(--text)] bg-[var(--accent-soft)] border-l-2 border-[var(--accent)] p-3 rounded-r-xl font-medium">
              {error}
            </p>
          )}
          </div>
        </BorderGlow>

        <BorderGlow backgroundColor="#0f1011" borderRadius={22} glowColor="225 90 70" colors={['#6f8fff', '#ba5539', '#a855f7']} className="lg:col-span-2 lg:sticky lg:top-8">
          <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[var(--text)]">Quote summary</h2>
            <span className="eyebrow text-[10px] text-[var(--agent-text)]">XRPL AMM</span>
          </div>
          {rate ? (
            <div className="space-y-3">
              <div className="pb-3 border-b border-[var(--border)]">
                <p className="eyebrow">Recipient gets</p>
                <p className="text-2xl font-bold tracking-tight font-mono-num text-[var(--agent-text)] mt-1">
                  {parseFloat(rate.estimatedReceive).toFixed(2)}{' '}
                  <span className="text-sm font-semibold text-[var(--text-muted)]">{toCurrency}</span>
                </p>
              </div>
              <Row label="Exchange rate" value={`1 ${fromCurrency} = ${Number(rate.rate).toFixed(4)} ${toCurrency}`} />
              <Row label="Minimum received" value={`${parseFloat(rate.minReceived).toFixed(2)} ${toCurrency}`} />
              <Row label="Spread fee" value={rate.fee} />
              <Row label="Network fee" value={rate.networkFee} />
              <div className="pt-2 flex justify-center">
                <SlideCommit
                  label={`Slide to send ${amount} ${fromCurrency}`}
                  doneLabel="Settled"
                  errorLabel="Failed"
                  onConfirm={handleSend}
                  trackColor="#1a1b1e"
                  handleColor="#ba5539"
                  successColor="#4cc38a"
                  dangerColor="#f2705f"
                  width={280}
                  height={54}
                  radius={27}
                  holdMs={1200}
                />
              </div>
            </div>
          ) : (
            <div className="text-xs text-[var(--text-faint)] py-8 text-center">
              Enter a recipient address and amount, then check the live quote.
            </div>
          )}
          </div>
        </BorderGlow>
      </div>
    </DesktopPage>
  );
}

function Row({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between text-xs sm:text-sm">
      <span className="text-[var(--text-muted)]">{label}</span>
      <span className={`font-mono-num ${strong ? 'font-bold text-[var(--text)]' : 'font-medium text-[var(--text)]'}`}>
        {value}
      </span>
    </div>
  );
}

export default function Send() {
  return (
    <Suspense fallback={<div className="lg:pl-64 min-h-screen bg-[var(--bg)] flex items-center justify-center text-sm font-mono-num text-[var(--text-faint)]">Loading...</div>}>
      <SendInner />
    </Suspense>
  );
}
