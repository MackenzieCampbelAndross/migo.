// app/components/ChatBot.js
'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useWallet } from './WalletProvider';
import { apiFetch } from '@/lib/client-api';

export default function ChatBot() {
  const pathname = usePathname();
  const { user } = useWallet();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Ask about XRPL rates, fees, or how to send a payment.' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user || pathname === '/' || pathname === '/create' || pathname === '/login' || pathname.startsWith('/auth')) return null;

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim().slice(0, 500);
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const data = await apiFetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ message: userMsg }),
      });
      setMessages((m) => [...m, { role: 'bot', text: data.reply || 'No reply available.' }]);
    } catch (error) {
      setMessages((m) => [...m, { role: 'bot', text: error?.message || 'Request failed.' }]);
    }
    setLoading(false);
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-20 lg:bottom-6 right-5 lg:right-6 z-50 w-11 h-11 rounded-full flex items-center justify-center transition-transform active:scale-95 bg-[var(--surface-2)] text-[var(--text)] ring-1 ring-white/[0.15] shadow-[var(--shadow-pop)] hover:ring-[#6f8fff]/50"
        aria-label="Open Assistant"
      >
        {open ? (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-4 h-4 text-[var(--agent-text)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        )}
      </button>

      {open && (
        <div className="fixed bottom-36 lg:bottom-20 right-5 lg:right-6 z-50 w-[22rem] max-w-[calc(100vw-2.5rem)] h-[26rem] max-h-[65vh] rounded-2xl flex flex-col overflow-hidden bg-[var(--surface)] shadow-[var(--shadow-pop)] animate-scale-in">
          <div className="px-4 py-3 flex items-center justify-between bg-[var(--surface-2)] border-b border-[var(--border)]">
            <span className="text-xs font-semibold text-[var(--text)]">Migo Assistant</span>
            <span className="eyebrow text-[10px] text-[var(--agent-text)]">XRPL</span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {messages.map((m, i) => (
              <div key={i} className={`text-sm ${m.role === 'user' ? 'text-right' : ''}`}>
                <span className={`inline-block px-3.5 py-2 rounded-xl max-w-[85%] text-left ${
                  m.role === 'user'
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--surface-2)] text-[var(--text)] ring-1 ring-white/[0.08]'
                }`}>
                  {m.text}
                </span>
              </div>
            ))}
            {loading && (
              <div className="text-xs font-mono-num text-[var(--text-faint)] animate-pulse">Querying...</div>
            )}
          </div>
          <div className="p-2.5 border-t border-[var(--border)] flex gap-2 bg-[var(--surface)]">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Ask about a corridor or fee"
              className="input flex-1 px-3 py-2 text-xs"
            />
            <button onClick={send} disabled={loading} className="btn-primary px-3.5 py-2 text-xs">
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
