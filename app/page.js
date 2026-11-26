// app/page.js
'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { useWallet } from './components/WalletProvider';
import Logo from './components/Logo';
import Beams from './components/reactbits/Beams';
import BorderGlow from './components/reactbits/BorderGlow';
import SpecularButton from './components/reactbits/SpecularButton';
import BlurText from './components/reactbits/BlurText';
import { ArrowRight, CheckIcon, ShieldIcon, BoltIcon, GlobeIcon } from './components/icons';

const CORRIDORS = [
  { id: 'USD-INR', from: 'USD', to: 'INR', rate: 87.43, symbol: '₹', route: 'USD -> XRP AMM -> INR', fee: '0.000012 XRP' },
  { id: 'USD-EUR', from: 'USD', to: 'EUR', rate: 0.86, symbol: '€', route: 'USD -> XRP AMM -> EUR', fee: '0.000012 XRP' },
  { id: 'USD-NGN', from: 'USD', to: 'NGN', rate: 1381.47, symbol: '₦', route: 'USD -> XRP AMM -> NGN', fee: '0.000012 XRP' },
];

const LIFECYCLE = [
  {
    step: '01',
    title: 'Create wallet',
    summary: 'Enter your name, username, base currency, and a 4-digit PIN. Migo generates a live XRPL testnet account funded with 100 XRP and 500 units of your currency.',
    agentLabel: 'Faucet and trust line',
    agentItems: [
      'Generate Ed25519 keypair',
      'Fund 100 XRP from testnet faucet',
      'Set TrustSet limit for base currency',
    ],
    humanLabel: 'Your setup',
    humanItems: [
      'Pick @username and currency',
      'Set a 4-digit device PIN',
      'Wallet opens on dashboard',
    ],
  },
  {
    step: '02',
    title: 'Quote and pathfind',
    summary: 'Before any money moves, Migo dry-runs the transfer on the XRPL orderbook and AMM pools to calculate the exact delivery amount and slippage floor.',
    agentLabel: 'Ledger simulation',
    agentItems: [
      'Dry-run Payment via simulate RPC',
      'Bridge through XRP AMM liquidity',
      'Lock 0.5% DeliverMin floor',
    ],
    humanLabel: 'Your review',
    humanItems: [
      'Inspect live exchange rate',
      'Check network fee (0.000012 XRP)',
      'Confirm or cancel before signing',
    ],
  },
  {
    step: '03',
    title: 'Settle on ledger',
    summary: 'Slide to commit the payment. The XRP Ledger validates the transfer in 3 seconds and returns a verifiable transaction hash.',
    agentLabel: 'XRPL consensus',
    agentItems: [
      'Submit signed Payment transaction',
      'Enforce DeliverMin on-chain',
      'Record txHash in activity feed',
    ],
    humanLabel: 'Final receipt',
    humanItems: [
      'Instant balance update',
      'Open transaction on explorer',
      'No intermediary holds',
    ],
  },
];

const GUARDRAILS = [
  { Icon: BoltIcon, title: '3-second finality', body: 'Transfers clear directly on XRP Ledger consensus without batch windows.' },
  { Icon: GlobeIcon, title: 'Four currencies', body: 'Hold and convert USD, INR, EUR, and NGN through XRP AMM pools.' },
  { Icon: ShieldIcon, title: 'DeliverMin floor', body: 'Every cross-currency payment enforces a minimum received bound on-chain.' },
  { Icon: CheckIcon, title: '0.000012 XRP fee', body: 'Base network cost stays under a fraction of a cent with zero hidden markup.' },
];

const MARQUEE_ITEMS = [
  'USD / XRP AMM',
  'INR / XRP AMM',
  'EUR / XRP AMM',
  'NGN / XRP AMM',
  '3s ledger finality',
  '0.000012 XRP base fee',
  'DeliverMin slippage guard',
];

export default function LandingPage() {
  const router = useRouter();
  const { wallet } = useWallet();
  const [pastHero, setPastHero] = useState(false);
  const [corridorIdx, setCorridorIdx] = useState(0);
  const [simAmount, setSimAmount] = useState('100');
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 110);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = () => router.push(wallet ? '/dashboard' : '/create');
  const corridor = CORRIDORS[corridorIdx];
  const numericSim = Number.isFinite(Number(simAmount)) && Number(simAmount) > 0 ? Number(simAmount) : 0;
  const estReceive = (numericSim * corridor.rate).toFixed(2);
  const minReceive = (numericSim * corridor.rate * 0.995).toFixed(2);
  const step = LIFECYCLE[activeStep];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] relative overflow-x-hidden">
      {/* Header: migo. leftmost, SpecularButton rightmost */}
      <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
        <div
          className={`w-full transition-all duration-300 pointer-events-auto flex items-center justify-between ${
            pastHero
              ? 'px-5 sm:px-10 py-3 bg-[var(--surface)]/85 backdrop-blur-md border-b border-[var(--border)]'
              : 'px-5 sm:px-10 py-5'
          }`}
        >
          <button type="button" onClick={() => router.push('/')} className="shrink-0">
            <Logo size={pastHero ? 'md' : 'lg'} />
          </button>

          {pastHero && (
            <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-[var(--text-muted)]">
              <a href="#corridors" className="hover:text-[var(--text)] transition-colors">Corridors</a>
              <a href="#lifecycle" className="hover:text-[var(--text)] transition-colors">Lifecycle</a>
              <a href="#guardrails" className="hover:text-[var(--text)] transition-colors">Security</a>
            </nav>
          )}

          <SpecularButton
            size="sm"
            radius={999}
            tint="#ba5539"
            tintOpacity={0.85}
            textColor="#ffffff"
            lineColor="#ffffff"
            baseColor="#7a3420"
            intensity={1}
            idleIntensity={0.4}
            shineSize={12}
            shineFade={36}
            thickness={1.2}
            glow={1}
            followMouse
            proximity={250}
            onClick={go}
          >
            {wallet ? 'Open wallet' : 'Create wallet'}
            <ArrowRight className="w-3.5 h-3.5" />
          </SpecularButton>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero with React Bits Beams animated background */}
        <section className="relative min-h-[640px] flex items-center overflow-hidden">
          <div className="absolute inset-0 z-0 pointer-events-none">
            <Beams
              color="#6f8fff"
              beamWidth={42}
              rotation={28}
              speed={1.0}
              waveLength={120}
              glow={0.75}
              brightness={1.35}
              fade={0.35}
              mouseInteraction
              mouseStrength={0.9}
              opacity={0.85}
            />
          </div>

          <div className="relative z-10 w-full">
            <div className="w-full px-5 sm:px-10 pt-32 pb-20 sm:pt-36 sm:pb-24">
              <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                <div className="lg:col-span-6">
                  <BlurText
                    text="Move money across borders in 3 seconds."
                    className="text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[1.04] font-display"
                  />

                  <p className="mt-5 text-base sm:text-lg text-[var(--text-muted)] max-w-lg leading-relaxed">
                    Migo settles peer-to-peer transfers on the XRP Ledger with live AMM quotes, on-chain slippage bounds, and a 0.000012 XRP network fee.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <SpecularButton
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
                      onClick={go}
                    >
                      {wallet ? 'Open dashboard' : 'Create wallet'}
                      <ArrowRight className="w-4 h-4" />
                    </SpecularButton>
                    <a href="#lifecycle" className="btn-ghost px-6 py-3.5 text-sm">
                      See how it works
                    </a>
                  </div>
                </div>

                {/* Interactive corridor preview card */}
                <div className="lg:col-span-6">
                  <BorderGlow
                    backgroundColor="#0f1011"
                    borderRadius={24}
                    glowColor="225 90 70"
                    colors={['#6f8fff', '#ba5539', '#a855f7']}
                    animated
                  >
                    <div className="p-6 sm:p-7">
                    <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border)]">
                      <div>
                        <p className="eyebrow">Live corridor preview</p>
                        <p className="text-sm font-medium text-[var(--text)] mt-1 font-mono-num">{corridor.route}</p>
                      </div>
                      <span className="eyebrow px-2.5 py-1 rounded-full bg-[var(--agent-soft)] text-[var(--agent-text)]">
                        3s finality
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {CORRIDORS.map((c, idx) => {
                        const active = idx === corridorIdx;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setCorridorIdx(idx)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-mono-num transition-all ${
                              active
                                ? 'bg-[var(--surface-2)] text-[var(--text)] ring-1 ring-[#6f8fff]/50'
                                : 'bg-[var(--fill)] text-[var(--text-muted)] hover:text-[var(--text)]'
                            }`}
                          >
                            {c.from} to {c.to}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-5 grid sm:grid-cols-2 gap-3">
                      <div className="card-subtle p-4">
                        <label className="eyebrow block mb-2">You send ({corridor.from})</label>
                        <input
                          type="number"
                          value={simAmount}
                          onChange={(e) => setSimAmount(e.target.value)}
                          className="w-full bg-transparent text-2xl font-bold font-mono-num text-[var(--text)] focus:outline-none"
                          min="1"
                        />
                      </div>
                      <div className="card-subtle p-4">
                        <p className="eyebrow mb-2">Recipient gets ({corridor.to})</p>
                        <p className="text-2xl font-bold font-mono-num text-[var(--agent-text)]">
                          {corridor.symbol}{estReceive}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 pt-4 border-t border-[var(--border)] text-xs font-mono-num">
                      <div className="flex justify-between">
                        <span className="text-[var(--text-muted)]">Exchange rate</span>
                        <span className="text-[var(--text)]">1 {corridor.from} = {corridor.rate} {corridor.to}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--text-muted)]">Minimum received (0.5% guard)</span>
                        <span className="text-[var(--text)]">{corridor.symbol}{minReceive} {corridor.to}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--text-muted)]">Network fee</span>
                        <span className="text-[var(--success)]">{corridor.fee}</span>
                      </div>
                    </div>
                    </div>
                  </BorderGlow>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Marquee */}
        <section id="corridors" className="border-y border-[var(--border)] bg-[var(--surface)]/60 py-4 overflow-hidden">
          <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <span key={i} className="eyebrow text-[11px] flex items-center gap-3 text-[var(--text-muted)]">
                <span className="w-1 h-1 rounded-full bg-[var(--agent)]" />
                {item}
              </span>
            ))}
          </div>
        </section>

        {/* Interactive 3-step lifecycle (left-aligned from leftmost) */}
        <section id="lifecycle" className="w-full px-5 sm:px-10 py-20 sm:py-28">
          <div className="max-w-xl mb-12">
            <p className="eyebrow mb-3">Transfer lifecycle</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] font-display">
              One transfer, start to finish.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[var(--text-muted)]">
              Select a stage to inspect what the XRP Ledger handles and what stays under your control.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 flex lg:flex-col gap-2 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
              {LIFECYCLE.map((item, idx) => {
                const active = idx === activeStep;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`relative text-left px-5 py-4 rounded-2xl transition-all shrink-0 lg:shrink lg:w-full ${
                      active
                        ? 'bg-[var(--surface)] ring-1 ring-white/[0.14]'
                        : 'hover:bg-[var(--fill)] text-[var(--text-muted)]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`eyebrow ${active ? 'text-[var(--agent-text)]' : 'text-[var(--text-faint)]'}`}>
                        {item.step}
                      </span>
                      <span className="text-sm font-semibold text-[var(--text)]">{item.title}</span>
                    </div>
                    {active && (
                      <motion.p
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="hidden lg:block mt-2 text-xs text-[var(--text-muted)] leading-relaxed pl-8"
                      >
                        {item.summary}
                      </motion.p>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
              <BorderGlow
                backgroundColor="#0f1011"
                borderRadius={22}
                glowColor="225 90 70"
                colors={['#6f8fff', '#a9bcff', '#38bdf8']}
              >
                <div className="p-6">
                  <p className="eyebrow text-[var(--agent-text)] mb-2">Ledger automation</p>
                  <h3 className="text-base font-semibold text-[var(--text)] mb-4">{step.agentLabel}</h3>
                  <ul className="space-y-3">
                    {step.agentItems.map((line) => (
                      <li key={line} className="flex items-start gap-2.5 text-sm text-[var(--text-muted)]">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--agent)] shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </BorderGlow>

              <BorderGlow
                backgroundColor="#0f1011"
                borderRadius={22}
                glowColor="15 80 65"
                colors={['#ba5539', '#e88a69', '#f0b13f']}
              >
                <div className="p-6">
                  <p className="eyebrow text-[var(--accent-text)] mb-2">Your control</p>
                  <h3 className="text-base font-semibold text-[var(--text)] mb-4">{step.humanLabel}</h3>
                  <ul className="space-y-3">
                    {step.humanItems.map((line) => (
                      <li key={line} className="flex items-start gap-2.5 text-sm text-[var(--text-muted)]">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </BorderGlow>
            </div>
          </div>
        </section>

        {/* Guardrails 4-column grid (left-aligned from leftmost) */}
        <section id="guardrails" className="w-full px-5 sm:px-10 pb-20 sm:pb-28">
          <div className="border-t border-[var(--border)] pt-16 mb-10">
            <p className="eyebrow mb-3">Architecture</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] font-display">
              Built for predictable settlement.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {GUARDRAILS.map(({ Icon, title, body }) => (
              <BorderGlow
                key={title}
                backgroundColor="#0f1011"
                borderRadius={22}
                glowColor="225 90 70"
                colors={['#6f8fff', '#ba5539', '#a855f7']}
              >
                <div className="p-6">
                  <span className="w-9 h-9 rounded-full bg-[var(--surface-2)] ring-1 ring-white/[0.08] text-[var(--agent-text)] flex items-center justify-center mb-4">
                    <Icon className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm font-semibold text-[var(--text)]">{title}</h3>
                  <p className="mt-2 text-xs text-[var(--text-muted)] leading-relaxed">{body}</p>
                </div>
              </BorderGlow>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="w-full px-5 sm:px-10 pb-20">
          <div className="relative overflow-hidden card p-8 sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-40 opacity-35 blur-3xl"
              style={{
                background:
                  'linear-gradient(90deg, rgba(111, 143, 255, 0.35), rgba(186, 85, 57, 0.35))',
              }}
            />
            <div className="relative z-10 max-w-lg">
              <p className="eyebrow mb-3">Start on testnet</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] font-display">
                Create a wallet in 10 seconds.
              </h2>
              <p className="mt-3 text-sm text-[var(--text-muted)]">
                Pick a name, currency, and 4-digit PIN. Your testnet balance is funded automatically.
              </p>
              <div className="mt-7">
                <SpecularButton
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
                  onClick={go}
                >
                  {wallet ? 'Open dashboard' : 'Create wallet'}
                  <ArrowRight className="w-4 h-4" />
                </SpecularButton>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[var(--border)] py-8">
        <div className="w-full px-5 sm:px-10 flex flex-wrap items-center justify-between gap-4">
          <Logo size="sm" />
          <span className="eyebrow text-[11px]">XRP Ledger Testnet · migo.</span>
        </div>
      </footer>
    </div>
  );
}
