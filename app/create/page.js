// app/create/page.js
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/client-api';
import { useWallet } from '../components/WalletProvider';
import Logo from '../components/Logo';
import CodeSlots from '../components/reactbits/CodeSlots';
import GlideSelect from '../components/reactbits/GlideSelect';
import BorderGlow from '../components/reactbits/BorderGlow';
import SpecularButton from '../components/reactbits/SpecularButton';
import BlurText from '../components/reactbits/BlurText';
import { ArrowRight, CheckIcon, WalletIcon } from '../components/icons';

const CURRENCIES = [
  { value: 'USD', label: 'USD', tag: 'US Dollar' },
  { value: 'INR', label: 'INR', tag: 'Indian Rupee' },
  { value: 'EUR', label: 'EUR', tag: 'Euro' },
  { value: 'NGN', label: 'NGN', tag: 'Nigerian Naira' },
];

const FACTS = [
  'Generates a live XRPL testnet account via faucet.',
  'Sets a trust line and mints 500 units of your currency.',
  'Stores your 4-digit PIN locally for this session.',
];

export default function CreateWallet() {
  const router = useRouter();
  const { setSessionWallet } = useWallet();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [pin, setPin] = useState('');
  const [pinStatus, setPinStatus] = useState('idle');
  const [importMode, setImportMode] = useState(false);
  const [seed, setSeed] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    setError('');

    const cleanName = displayName.trim();
    const cleanUser = username.trim().replace(/^@/, '').toLowerCase();

    if (!cleanName) {
      setError('Enter your name.');
      return;
    }
    if (!/^[a-z0-9_]{3,24}$/.test(cleanUser)) {
      setError('Username must be 3 to 24 letters, numbers, or underscores.');
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setPinStatus('error');
      setError('Enter a 4-digit PIN.');
      return;
    }
    if (importMode && !seed.trim()) {
      setError('Enter your XRPL testnet seed.');
      return;
    }

    setBusy(true);
    try {
      const data = await apiFetch('/api/demo/wallet', {
        method: 'POST',
        body: JSON.stringify({
          displayName: cleanName,
          username: cleanUser,
          baseCurrency: currency,
          ...(importMode ? { seed: seed.trim() } : {}),
        }),
      });

      if (!data.success || !data.address) {
        throw new Error('Wallet creation failed');
      }

      setPinStatus('success');
      setSessionWallet({
        address: data.address,
        seed: data.seed,
        displayName: data.displayName || cleanName,
        username: data.username || cleanUser,
        baseCurrency: data.baseCurrency || currency,
        pin,
        balances: data.balances,
      });
      router.push('/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to create your wallet right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col relative overflow-x-hidden">
      <header className="relative z-10 w-full border-b border-[var(--border)]">
        <div className="w-full px-5 sm:px-10 h-16 flex items-center justify-between">
          <button type="button" onClick={() => router.push('/')}><Logo /></button>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center">
        <div className="w-full px-5 sm:px-10 py-12 lg:py-16">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-5 hidden lg:block">
              <span className="w-11 h-11 rounded-full bg-[var(--agent-soft)] ring-1 ring-[#6f8fff]/30 text-[var(--agent-text)] flex items-center justify-center">
                <WalletIcon className="w-5 h-5" />
              </span>
              <BlurText
                text="Your XRPL wallet, ready in seconds."
                as="h2"
                className="mt-5 text-3xl font-bold tracking-[-0.03em] font-display"
              />
              <p className="mt-4 text-sm text-[var(--text-muted)] leading-relaxed">
                Pick a handle, base currency, and 4-digit PIN. Migo funds a testnet account and opens your dashboard.
              </p>
              <ul className="mt-8 space-y-3">
                {FACTS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-[var(--text-muted)]">
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-[var(--agent-soft)] text-[var(--agent-text)] flex items-center justify-center shrink-0">
                      <CheckIcon className="w-3 h-3" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <BorderGlow
                backgroundColor="#0f1011"
                borderRadius={24}
                glowColor="15 80 65"
                colors={['#ba5539', '#6f8fff', '#a855f7']}
                className="max-w-lg mx-auto lg:mx-0"
              >
                <div className="p-6 sm:p-8">
                <p className="eyebrow mb-2">Wallet setup</p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] font-display">
                  Create your Migo wallet
                </h1>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  Enter your details and choose a 4-digit PIN.
                </p>

                <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                  <div>
                    <label className="label block mb-1.5">Full name</label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="input px-4 py-3 text-sm"
                      autoComplete="name"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label block mb-1.5">Username</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-faint)]">@</span>
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="alex"
                          className="input pl-8 pr-4 py-3 text-sm"
                          autoComplete="username"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="label block mb-1.5">Currency</label>
                      <GlideSelect
                        options={CURRENCIES}
                        value={currency}
                        onChange={setCurrency}
                        size="md"
                        menuWidth={200}
                        surfaceColor="#1a1b1e"
                        highlightColor="#27292e"
                        textColor="#f5f4fa"
                        accentColor="#ba5539"
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="label">4-digit PIN</label>
                      <span className="eyebrow text-[10px]">Device unlock</span>
                    </div>
                    <div className="card-subtle p-4 flex justify-center">
                      <CodeSlots
                        length={4}
                        value={pin}
                        onChange={(v) => { setPin(v); if (pinStatus !== 'idle') setPinStatus('idle'); }}
                        mask
                        status={pinStatus}
                        disabled={busy}
                        accentColor="#6f8fff"
                        inkColor="#6f8fff"
                        slotColor="#0f1011"
                        digitColor="#f5f4fa"
                        dangerColor="#f2705f"
                        slotSize={48}
                        gap={10}
                      />
                    </div>
                  </div>

                  {importMode && (
                    <div>
                      <label className="label block mb-1.5">Existing XRPL testnet seed</label>
                      <input
                        type="password"
                        value={seed}
                        onChange={(e) => setSeed(e.target.value)}
                        placeholder="s..."
                        className="input px-4 py-3 text-sm font-mono-num"
                        autoComplete="off"
                      />
                    </div>
                  )}

                  {error && (
                    <p role="alert" className="text-sm text-[var(--text)] bg-[var(--accent-soft)] border-l-2 border-[var(--accent)] p-3.5 rounded-r-xl font-medium">
                      {error}
                    </p>
                  )}

                  <SpecularButton
                    type="submit"
                    disabled={busy}
                    size="md"
                    radius={999}
                    tint="#ba5539"
                    tintOpacity={0.9}
                    textColor="#ffffff"
                    lineColor="#ffffff"
                    baseColor="#7a3420"
                    intensity={1}
                    idleIntensity={0.35}
                    shineSize={10}
                    shineFade={34}
                    thickness={1.2}
                    glow={1}
                    followMouse
                    proximity={250}
                    className="w-full"
                  >
                    {busy ? 'Funding wallet on XRPL testnet...' : (importMode ? 'Import wallet' : 'Create wallet')}
                    {!busy && <ArrowRight className="w-4 h-4" />}
                  </SpecularButton>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => { setImportMode((m) => !m); setError(''); }}
                      className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--agent-text)] transition-colors"
                    >
                      {importMode ? 'Create a new faucet wallet instead' : 'Import an existing XRPL testnet seed'}
                    </button>
                  </div>
                </form>
                </div>
              </BorderGlow>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
