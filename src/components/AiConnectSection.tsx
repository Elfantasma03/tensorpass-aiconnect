import { useAiConnect } from '@tensorpass/aiconnect-react';
import { hasConfiguredSiteKey } from '../services/aiConnect';

interface AiConnectSectionProps {
  onOpenConcierge: () => void;
}

const TOOL_SPECS = [
  {
    name: 'search_catalog(query, category?, maxPrice?)',
    description:
      'Matches customer goals and budget ceilings against all 9 templates, automation kits, and setup packages.',
  },
  {
    name: 'search_docs(query)',
    description:
      'Retrieves policy passages covering refunds, 50% deposits, revision rounds, licensing, and Vercel handoff.',
  },
  {
    name: 'get_item_details(id)',
    description:
      'Inspects full deliverables, pricing, and turnaround days for a recommended SKU before answering.',
  },
  {
    name: 'draft_ticket(name, email, topic, summary)',
    description:
      'Creates a structured support or custom scoping ticket card inside chat with one-click clipboard copy.',
  },
];

export function AiConnectSection({ onOpenConcierge }: AiConnectSectionProps) {
  const { state, openPicker } = useAiConnect();
  const isConnected = state.status === 'connected';

  return (
    <section id="ai-connect-overview" className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-blue-700">
              TensorPass AI Connect Showcase
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Grounded answers powered by visitor AI accounts.
            </h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Kestrel Studio uses <span className="font-mono text-xs text-slate-800">@tensorpass/aiconnect</span> so visitors can run storefront search and concierge chat with their own AI Wallet or TensorPass session—without exposing server API keys. When no site key or wallet is connected, the automatic simulator runs the exact same four MCP-style tools locally.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openPicker}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-900 transition-colors hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isConnected ? 'Manage AI Wallet Connection' : 'Connect AI Wallet'}
              </button>
              <button
                type="button"
                onClick={onOpenConcierge}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Test Concierge Tools
              </button>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              {isConnected
                ? `Connected via ${state.providerName}${state.model ? ` (${state.model})` : ''}.`
                : hasConfiguredSiteKey
                  ? 'Site key configured. Connect AI Wallet anytime, or test immediately via the built-in tool simulator.'
                  : 'Running in zero-config simulator mode (set VITE_TENSORPASS_SITE_KEY for live TensorPass sessions).'}
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {TOOL_SPECS.map((tool, index) => (
              <div
                key={tool.name}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <p className="text-xs font-medium text-slate-400 tabular-nums">
                  0{index + 1}. MCP Tool
                </p>
                <h3 className="mt-1 font-mono text-xs font-medium text-slate-900 break-all">
                  {tool.name}
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  {tool.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
