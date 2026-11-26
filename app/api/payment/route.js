import * as xrpl from 'xrpl';
import { ApiError, readJson, readQuery, withApi } from '@/lib/api';
import { walletFromSeed } from '@/lib/signing/server-signer';
import { getQuote, PaymentError, sendPayment } from '@/lib/xrpl-payment';
import { paymentSchema, quoteQuerySchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function validateDestination(input, senderAddress) {
  const address = String(input || '').trim();
  if (!xrpl.isValidClassicAddress(address)) {
    throw new ApiError(400, 'Please enter a valid XRPL r-address');
  }
  if (address === senderAddress) {
    throw new ApiError(400, 'You cannot send money to yourself');
  }
  return address;
}

export async function GET(req) {
  return withApi(req, async () => {
    const searchParams = new URL(req.url).searchParams;
    const senderAddress = String(searchParams.get('senderAddress') || '').trim();
    if (!xrpl.isValidClassicAddress(senderAddress)) {
      throw new ApiError(400, 'Invalid sender wallet address');
    }

    const quoteParams = new URLSearchParams(searchParams);
    quoteParams.delete('senderAddress');
    const query = readQuery(quoteParams, quoteQuerySchema);
    const destAddress = validateDestination(query.recipient, senderAddress);

    let quote;
    try {
      quote = await getQuote({
        fromCurrency: query.fromCurrency,
        toCurrency: query.toCurrency,
        amount: query.amount,
        senderAddress,
        receiverAddress: destAddress,
      });
    } catch (error) {
      if (error instanceof PaymentError) {
        throw new ApiError(400, error.message);
      }
      throw error;
    }

    return {
      success: true,
      ...quote,
      recipient: {
        address: destAddress,
        username: null,
        displayName: '',
      },
    };
  });
}

export async function POST(req) {
  return withApi(req, async () => {
    const raw = await req.json().catch(() => null);
    if (!raw || typeof raw !== 'object') throw new ApiError(400, 'Invalid JSON body');

    const { seed: rawSeed, ...paymentFields } = raw;
    const seed = String(rawSeed || '').trim();
    if (!seed) throw new ApiError(400, 'Wallet seed is required to sign testnet payments');

    let senderWallet;
    try {
      senderWallet = walletFromSeed(seed);
    } catch {
      throw new ApiError(400, 'Invalid wallet seed');
    }

    const parsed = paymentSchema.safeParse(paymentFields);
    if (!parsed.success) {
      throw new ApiError(400, parsed.error.issues[0]?.message || 'Invalid payment request');
    }
    const body = parsed.data;
    const destAddress = validateDestination(body.to, senderWallet.address);

    let quote;
    try {
      quote = await getQuote({
        fromCurrency: body.fromCurrency,
        toCurrency: body.toCurrency,
        amount: body.amount,
        senderAddress: senderWallet.address,
        receiverAddress: destAddress,
      });

      const result = await sendPayment({
        senderWallet,
        destAddress,
        sendAmount: body.amount,
        sendMaxCurrency: body.fromCurrency,
        destCurrency: body.toCurrency,
        destAmount: quote.estimatedReceive,
        minimumReceived: quote.minReceived,
      });

      return {
        success: true,
        ...result,
        receiver: destAddress,
      };
    } catch (error) {
      if (error instanceof PaymentError) {
        throw new ApiError(400, error.message);
      }
      throw error;
    }
  });
}
