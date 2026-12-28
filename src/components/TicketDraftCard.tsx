import { useState } from 'react';
import { Check, Copy, Ticket } from 'lucide-react';
import type { TicketDraft } from '../services/tools';

interface TicketDraftCardProps {
  ticket: TicketDraft;
}

export function TicketDraftCard({ ticket }: TicketDraftCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(ticket.clipboardText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy via temporary textarea if clipboard permission is restricted
      const textarea = document.createElement('textarea');
      textarea.value = ticket.clipboardText;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-700">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2 font-medium text-slate-900">
          <Ticket className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
          <span>Support Ticket Draft</span>
        </div>
        <span className="font-mono text-[11px] font-medium text-slate-500 tabular-nums">
          {ticket.ticketId}
        </span>
      </div>

      <dl className="mt-2.5 space-y-1.5">
        <div className="flex justify-between gap-3">
          <dt className="text-slate-500 shrink-0">Requester</dt>
          <dd className="text-right font-medium text-slate-900 truncate">
            {ticket.name} ({ticket.email})
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-slate-500 shrink-0">Topic</dt>
          <dd className="text-right font-medium text-slate-900">{ticket.topic}</dd>
        </div>
        <div className="pt-1">
          <dt className="text-slate-500">Summary</dt>
          <dd className="mt-0.5 text-slate-800 leading-relaxed">{ticket.summary}</dd>
        </div>
        <div className="pt-1 text-[11px] text-slate-500">
          Response SLA: {ticket.estimatedResponse}
        </div>
      </dl>

      <div className="mt-3 pt-2.5 border-t border-slate-100 flex justify-end">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-100 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span className="text-emerald-800">Copied to Clipboard</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Copy Ticket Draft</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
