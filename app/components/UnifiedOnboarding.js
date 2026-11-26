// app/components/UnifiedOnboarding.js
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, setUnlockToken } from '@/lib/client-api';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import Logo from './Logo';
import CodeSlots from './reactbits/CodeSlots';
import GlideSelect from './reactbits/GlideSelect';
import { CheckIcon, ArrowRight } from './icons';

const COUNTRIES = [
  { code: '+1', name: 'United States' },
  { code: '+91', name: 'India' },
  { code: '+44', name: 'United Kingdom' },
  { code: '+234', name: 'Nigeria' },
  { code: '+33', name: 'France' },
  { code: '+49', name: 'Germany' },
  { code: '+61', name: 'Australia' },
  { code: '+81', name: 'Japan' },
  { code: '+65', name: 'Singapore' },
  { code: '+971', name: 'United Arab Emirates' },
];

const BENEFITS = [
  'Set up a non custodial wallet in about a minute',
  'Verify your email, then protect the device with a PIN',
  'Fund your first test transfers automatically',
];

export default function UnifiedOnboarding() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [pin, setPin] = useState('');

  const [otpSent, setOtpSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  const [otpSlotStatus, setOtpSlotStatus] = useState('idle');
  const [pinSlotStatus, setPinSlotStatus] = useState('idle');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSendOtp = async () => {
    setError('');
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setBusy(true);
    setStatusMessage('Sending verification code...');
    try {
      const { error: authError } = await createSupabaseBrowserClient().auth.signInWithOtp({
        email: cleanEmail,
        options: { shouldCreateUser: true },
      });
      if (authError) throw authError;

      setOtpSent(true);
      setCooldown(60);
      setStatusMessage(`Verification code sent to ${cleanEmail}`);
    } catch (err) {
      setError(err.message || 'Unable to send code. Please try again.');
      setStatusMessage('');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateWallet = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    setError('');
    setStatusMessage('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanToken = token.trim();
    const cleanPhoneDigits = phone.replace(/\D/g, '');
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    const cleanPin = pin.trim();

    if (!cleanEmail) { setError('Please enter your email.'); return; }
    if (!cleanToken || cleanToken.length !== 6) { setError('Enter the 6 digit code sent to your email.'); setOtpSlotStatus('error'); return; }
    if (!cleanPhoneDigits || cleanPhoneDigits.length < 7) { setError('Please enter a valid mobile number.'); return; }
    if (!cleanUsername || cleanUsername.length < 3) { setError('Choose a username of at least 3 characters.'); return; }
    if (!/^\d{4}$/.test(cleanPin)) { setError('Choose a 4 digit device PIN.'); setPinSlotStatus('error'); return; }

    const fullPhone = `${countryCode}${cleanPhoneDigits}`;

    setBusy(true);
    setStatusMessage('Verifying credentials...');

    try {
      await apiFetch('/api/onboarding/verify', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, token: cleanToken }),
      });
      setOtpSlotStatus('success');

      setStatusMessage('Saving mobile number...');
      await apiFetch('/api/onboarding/phone', { method: 'POST', body: JSON.stringify({ phone: fullPhone }) });

      setStatusMessage('Generating XRPL Testnet wallet...');
      await apiFetch('/api/wallet', {
        method: 'POST',
        body: JSON.stringify({ username: cleanUsername, displayName: cleanUsername, baseCurrency: currency }),
      });

      setStatusMessage('Setting device security PIN...');
      const pinRes = await apiFetch('/api/onboarding/pin', {
        method: 'POST',
        body: JSON.stringify({ pin: cleanPin, confirmation: cleanPin }),
      });
      setPinSlotStatus('success');
      if (pinRes?.unlockToken) setUnlockToken(pinRes.unlockToken);

      setStatusMessage('Wallet created. Redirecting...');
      setTimeout(() => router.push('/dashboard'), 500);
    } catch (err) {
      setError(err.message || 'Registration failed. Check your details and try again.');
      setStatusMessage('');
      setBusy(false);
      setOtpSlotStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-white text-[var(--text)] grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[var(--surface)] border-r border-[var(--border)] px-12 py-12">
        <button onClick={() => router.push('/')} className="self-start"><Logo /></button>

        <div className="max-w-md animate-fade-up">
          <h2 className="text-3xl font-bold tracking-tight font-display leading-tight">
            Your money, moving across borders instantly.
          </h2>
          <p className="mt-4 text-[var(--text-muted)] leading-relaxed">
            Create a non custodial wallet secured by hardware grade encryption and settle on the XRP Ledger in seconds.
          </p>
          <ul className="mt-8 space-y-3">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-start gap-3 text-sm text-[var(--text)]">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                  <CheckIcon className="w-3.5 h-3.5" />
                </span>
                {b}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-[var(--text-faint)]">Secured by Migo cryptography.</p>
      </div>

      {/* Form panel */}
      <div className="flex flex-col">
        <div className="lg:hidden px-5 h-14 flex items-center border-b border-[var(--border)]">
          <button onClick={() => router.push('/')}><Logo size="sm" /></button>
        </div>

        <div className="flex-1 flex items-start lg:items-center justify-center px-5 sm:px-8 py-10">
          <div className="w-full max-w-md animate-fade-up">
            <h1 className="text-2xl font-bold tracking-tight font-display">Create your Migo wallet</h1>
            <p className="text-sm text-[var(--text-muted)] mt-1.5 mb-8">Enter your email, verification code and mobile number to get started.</p>

            <form onSubmit={handleCreateWallet} className="space-y-5">
              {/* Email + OTP send */}
              <div>
                <label className="label block mb-1.5">Email address</label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    disabled={busy}
                    className="input px-4 py-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={busy || cooldown > 0 || !email}
                    className="btn-ghost px-4 py-3 text-xs font-bold shrink-0 disabled:opacity-40"
                  >
                    {cooldown > 0 ? `${cooldown}s` : otpSent ? 'Resend' : 'Send code'}
                  </button>
                </div>
              </div>

              {/* 6 digit code */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label">6 digit email code</label>
                  {otpSent && <span className="text-xs font-semibold text-[var(--accent)]">Code sent</span>}
                </div>
                <div className="flex justify-center p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                  <CodeSlots
                    length={6}
                    value={token}
                    onChange={(val) => { setToken(val); if (otpSlotStatus === 'error') setOtpSlotStatus('idle'); }}
                    status={otpSlotStatus}
                    disabled={busy}
                    accentColor="#6d28d9"
                    inkColor="#6d28d9"
                    slotColor="#ffffff"
                    digitColor="#0b0d10"
                    dangerColor="#0b0d10"
                    slotSize={44}
                    gap={6}
                    radius={12}
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="label block mb-1.5">Mobile number</label>
                <div className="flex gap-2 items-center">
                  <GlideSelect
                    options={COUNTRIES.map((c) => ({ value: c.code, label: c.code, tag: c.name }))}
                    value={countryCode}
                    onChange={(val) => setCountryCode(val)}
                    disabled={busy}
                    size="md"
                    menuWidth={200}
                    surfaceColor="#ffffff"
                    highlightColor="#f1f3f6"
                    accentColor="#6d28d9"
                    className="w-28 shrink-0"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="555 123 4567"
                    disabled={busy}
                    className="input px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              {/* Username + currency */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label block mb-1.5">Username</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-faint)] text-sm">@</span>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      placeholder="alex"
                      maxLength={20}
                      disabled={busy}
                      className="input pl-7 pr-3 py-2.5 text-sm font-medium"
                    />
                  </div>
                </div>
                <div>
                  <label className="label block mb-1.5">Currency</label>
                  <GlideSelect
                    options={[
                      { value: 'USD', label: 'USD', tag: 'United States' },
                      { value: 'INR', label: 'INR', tag: 'India' },
                      { value: 'EUR', label: 'EUR', tag: 'Europe' },
                      { value: 'NGN', label: 'NGN', tag: 'Nigeria' },
                    ]}
                    value={currency}
                    onChange={(val) => setCurrency(val)}
                    disabled={busy}
                    size="md"
                    menuWidth={180}
                    surfaceColor="#ffffff"
                    highlightColor="#f1f3f6"
                    accentColor="#6d28d9"
                    className="w-full"
                  />
                </div>
              </div>

              {/* PIN */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label">4 digit device PIN</label>
                  <span className="text-xs text-[var(--text-faint)]">Protects unlocks</span>
                </div>
                <div className="flex justify-center p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                  <CodeSlots
                    length={4}
                    value={pin}
                    onChange={(val) => { setPin(val); if (pinSlotStatus === 'error') setPinSlotStatus('idle'); }}
                    status={pinSlotStatus}
                    mask
                    disabled={busy}
                    accentColor="#6d28d9"
                    inkColor="#6d28d9"
                    slotColor="#ffffff"
                    digitColor="#0b0d10"
                    dangerColor="#0b0d10"
                    slotSize={48}
                    gap={10}
                    radius={12}
                  />
                </div>
              </div>

              {statusMessage && (
                <p className="text-xs text-[var(--text-muted)] bg-[var(--surface)] border border-[var(--border)] p-3 rounded-xl font-medium">{statusMessage}</p>
              )}
              {error && (
                <p className="text-xs text-[var(--text)] bg-[var(--surface)] border-l-2 border-[var(--accent)] p-3 rounded-r-xl font-semibold">{error}</p>
              )}

              <button type="submit" disabled={busy} className="btn-primary w-full py-3.5 text-sm inline-flex items-center justify-center gap-2">
                {busy ? 'Processing...' : 'Create wallet'}
                {!busy && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <p className="text-center text-sm text-[var(--text-muted)] mt-6">
              Already set up?{' '}
              <button onClick={() => router.push('/login')} className="font-semibold text-[var(--text)] hover:text-[var(--accent)] transition-colors">Log in</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
