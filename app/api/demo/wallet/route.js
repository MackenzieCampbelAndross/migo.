// app/api/demo/wallet/route.js
// Demo-mode only. Creates a live XRPL testnet wallet (faucet + best-effort trust
// line + starting USD balance) and returns balances. No Supabase auth or
// persistence; the seed is discarded (testnet demo only).
// Disabled unless NEXT_PUBLIC_DEMO_MODE=true.

import * as xrpl from 'xrpl';
import { ApiError, withApi } from '@/lib/api';
import { getClient } from '@/lib/xrpl-client';
import { ensureTrustLine, getBalances, mintTokens, STARTING_BALANCES } from '@/lib/xrpl-wallet';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req) {
  return withApi(req, async () => {
    const body = await req.json().catch(() => ({}));
    const baseCurrency = ['USD', 'INR', 'EUR', 'NGN'].includes(body?.baseCurrency) ? body.baseCurrency : 'USD';
    const displayName = String(body?.displayName || '').trim().slice(0, 50);
    const username = String(body?.username || '').trim().replace(/^@/, '').toLowerCase().slice(0, 24);
    const client = await getClient();

    let wallet;
    let balance = '0';
    if (body?.seed) {
      try {
        wallet = xrpl.Wallet.fromSeed(String(body.seed).trim());
      } catch {
        throw new ApiError(400, 'Invalid XRPL seed');
      }
      try { await ensureTrustLine(wallet, baseCurrency); } catch { /* ignore */ }
    } else {
      const funded = await client.fundWallet();
      wallet = funded.wallet;
      balance = funded.balance;
      // Best-effort: a dead issuer or reserve hiccup must not break wallet creation.
      try { await ensureTrustLine(wallet, baseCurrency); } catch { /* ignore */ }
      try { await mintTokens(wallet.address, baseCurrency, STARTING_BALANCES[baseCurrency]); } catch { /* ignore */ }
    }

    let balances;
    try {
      balances = await getBalances(wallet.address);
    } catch {
      balances = { XRP: balance, USD: '0', INR: '0', EUR: '0', NGN: '0' };
    }

    return {
      success: true,
      address: wallet.address,
      seed: wallet.seed,
      displayName: displayName || 'Migo User',
      username: username || 'migo',
      baseCurrency,
      balances,
    };
  });
}

export async function GET(req) {
  return withApi(req, async () => {
    const address = new URL(req.url).searchParams.get('address');
    if (!address || !address.startsWith('r')) throw new ApiError(400, 'Invalid address');

    const balances = await getBalances(address);
    return { success: true, address, balances };
  });
}
