import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAiConnect } from '@tensorpass/aiconnect-react';
import { ArrowUpRight, Loader2, MessageSquare, RotateCcw, Send, Wallet, X } from 'lucide-react';
import {
  sendConciergeMessage,
  type ConciergeMessage,
  type SourceReference,
} from '../services/aiConnect';
import { MarkdownText } from './MarkdownText';
import { TicketDraftCard } from './TicketDraftCard';

interface ConciergeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  seededPrompt: { id: number; text: string } | null;
  onSelectSource: (source: SourceReference) => void;
}

const STARTER_PROMPTS = [
  'Which package fits a bakery under $500?',
  'Compare Setup Packages',
  'How do deposits and refunds work?',
  'Draft a support ticket for Maya Chen (maya@crumb.co) about custom pickup hours',
];

export function ConciergeDrawer({
  open,
  onOpenChange,
  seededPrompt,
  onSelectSource,
}: ConciergeDrawerProps) {
  const { state, openPicker } = useAiConnect();
  const [messages, setMessages] = useState<ConciergeMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastSeedIdRef = useRef<number | null>(null);
  const messagesRef = useRef<ConciergeMessage[]>([]);
  messagesRef.current = messages;

  const isLiveConnected = state.status === 'connected';

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, busy]);

  async function submitMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    const userMsg: ConciergeMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
    };

    const prior = messagesRef.current;
    setMessages([...prior, userMsg]);
    setInput('');
    setBusy(true);

    try {
      const reply = await sendConciergeMessage(prior, trimmed);
      setMessages((current) => [...current, reply]);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (seededPrompt && seededPrompt.id !== lastSeedIdRef.current) {
      lastSeedIdRef.current = seededPrompt.id;
      void submitMessage(seededPrompt.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seededPrompt]);

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitMessage(input);
  }

  function handleReset() {
    setMessages([]);
    setInput('');
  }

  if (!open) {
    return (
      <div className="fixed bottom-4 right-4 z-40 sm:bottom-5 sm:right-5">
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg transition-transform hover:scale-[1.02] hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <MessageSquare className="h-4 w-4 text-blue-400" aria-hidden="true" />
          <span>Support Concierge</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Kestrel Studio Support Concierge"
      className="fixed bottom-4 right-4 z-40 flex h-[min(600px,calc(100vh-5.5rem))] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:bottom-5 sm:right-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
        <div className="min-w-0">
          <h2 className="font-display text-sm font-semibold text-slate-900 truncate">
            Support Concierge
          </h2>
          <p className="text-[11px] text-slate-500 truncate">
            {isLiveConnected
              ? `Connected · ${state.providerName}`
              : 'Catalog & Policy Assistant · Simulator'}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={openPicker}
            title="Connect AI Wallet"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-100 cursor-pointer"
          >
            <Wallet className="h-3 w-3 text-slate-500" aria-hidden="true" />
            <span>{isLiveConnected ? 'Wallet' : 'Connect'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset conversation"
            title="Reset conversation"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Minimize Support Concierge"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 leading-relaxed">
              Ask about any template, automation kit, or setup package, compare turnaround times, check refund and deposit policies, or draft a support ticket.
            </div>
            <div className="space-y-2">
              <p className="text-[11px] font-medium text-slate-500">Suggested questions</p>
              <div className="flex flex-col gap-1.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void submitMessage(prompt)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-blue-700 hover:text-blue-700 cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] ${
                  msg.role === 'user'
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-800'
                }`}
              >
                {msg.role === 'user' ? (
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  <>
                    <MarkdownText content={msg.content} />

                    {msg.toolsUsed && msg.toolsUsed.length > 0 && (
                      <p className="mt-2.5 pt-2 border-t border-slate-200/80 font-mono text-[10px] text-slate-500">
                        Tools: {msg.toolsUsed.map((t) => t.name).join(' · ')}
                      </p>
                    )}

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {msg.sources.map((source) => (
                          <button
                            key={`${source.type}:${source.id}`}
                            type="button"
                            onClick={() => onSelectSource(source)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-blue-700 hover:text-blue-700 cursor-pointer"
                          >
                            <span>{source.label}</span>
                            <ArrowUpRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.ticketDraft && <TicketDraftCard ticket={msg.ticketDraft} />}
                  </>
                )}
              </div>
            </div>
          ))
        )}

        {busy && (
          <div className="flex items-start">
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-700" aria-hidden="true" />
              <span>Checking catalog and policies…</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleFormSubmit} className="border-t border-slate-200 bg-white p-3">
        <div className="flex items-center gap-2">
          <label htmlFor="concierge-input" className="sr-only">
            Ask Kestrel Studio Support Concierge
          </label>
          <input
            id="concierge-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about packages, policies, or draft a ticket…"
            disabled={busy}
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            aria-label="Send message"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-45 shrink-0 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </aside>
  );
}
