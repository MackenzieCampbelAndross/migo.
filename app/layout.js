// app/layout.js
import './globals.css';
import { WalletProvider } from './components/WalletProvider';
import AppNav from './components/AppNav';
import ChatBot from './components/ChatBot';
import ServiceWorkerRegister from './components/ServiceWorkerRegister';

export const metadata = {
  title: 'Migo — Send Money Anywhere',
  description: 'Non-custodial cross-border payments on the XRP Ledger',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Migo',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full dark" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#08090a" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/ambassador.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600;700&family=Geist:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full bg-[var(--bg)] text-[var(--text)] antialiased selection:bg-[var(--accent-soft)] selection:text-[var(--accent-text)]">
        <WalletProvider>
          <AppNav />
          <main>{children}</main>
          <ChatBot />
          <ServiceWorkerRegister />
        </WalletProvider>
      </body>
    </html>
  );
}
