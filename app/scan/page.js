// app/scan/page.js
'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '../components/WalletProvider';
import DesktopPage, { PageHeader } from '../components/DesktopPage';
import BorderGlow from '../components/reactbits/BorderGlow';
import { ScanIcon } from '../components/icons';

export default function Scan() {
  const { wallet } = useWallet();
  const router = useRouter();
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scannedAddress, setScannedAddress] = useState(null);
  const scannerRef = useRef(null);
  const stoppedRef = useRef(false);

  useEffect(() => {
    if (scannedAddress) {
      router.push(`/send?to=${encodeURIComponent(scannedAddress)}`);
    }
  }, [scannedAddress, router]);

  const stopScanner = useCallback(() => {
    if (scannerRef.current && !stoppedRef.current) {
      stoppedRef.current = true;
      scannerRef.current.stop().catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!wallet) return;
    let html5QrCode = null;

    const startScanner = async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        html5QrCode = new Html5Qrcode('qr-reader');
        scannerRef.current = html5QrCode;
        stoppedRef.current = false;

        await html5QrCode.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: Math.min(260, window.innerWidth - 80), height: Math.min(260, window.innerWidth - 80) } },
          (decodedText) => {
            stopScanner();
            const address = decodedText.trim();
            if (address.startsWith('r') && address.length >= 25) setScannedAddress(address);
            else { setError('Invalid XRPL QR code'); setScanning(false); }
          },
          () => {}
        );
        setScanning(true);
      } catch {
        setError('Camera access denied or unavailable.');
      }
    };

    startScanner();
    return () => stopScanner();
  }, [wallet, stopScanner]);

  if (!wallet) return null;

  return (
    <DesktopPage>
      <PageHeader
        eyebrow="QR scanner"
        title="Scan QR code"
        subtitle="Point your camera at a recipient QR code to prefill a payment."
      />
      <div className="max-w-md">
        <BorderGlow backgroundColor="#0f1011" borderRadius={22} glowColor="225 90 70" colors={['#6f8fff', '#ba5539', '#a855f7']}>
          <div className="p-4">
            <div className="rounded-xl overflow-hidden bg-[var(--surface-2)] border border-[var(--border)]" style={{ minHeight: 'min(360px, 52vh)' }}>
              <div id="qr-reader" />
            </div>
            {!scanning && !error && (
              <div className="flex items-center justify-center gap-2 text-xs font-mono-num text-[var(--text-faint)] py-4">
                <ScanIcon className="w-4 h-4 text-[var(--agent-text)]" /> Starting camera...
              </div>
            )}
          </div>
        </BorderGlow>
        {error && (
          <p role="alert" className="text-xs text-[var(--text)] bg-[var(--accent-soft)] border-l-2 border-[var(--accent)] p-3.5 rounded-r-xl font-medium mt-4">
            {error}
          </p>
        )}
      </div>
    </DesktopPage>
  );
}
