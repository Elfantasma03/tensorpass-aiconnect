import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Loader2, Search, X } from 'lucide-react';
import {
  runHeroSearch,
  type HeroSearchResponse,
  type SourceReference,
} from '../services/aiConnect';
import { MarkdownText } from './MarkdownText';

interface HeroSearchProps {
  onSelectSource: (source: SourceReference) => void;
  onOpenConciergeWithQuery: (query: string) => void;
}

const SAMPLE_QUERIES = [
  'Which package fits a bakery under $500?',
  'How do refunds work?',
  'Automation kits under $250',
  'What are your deposit terms?',
];

export function HeroSearch({ onSelectSource, onOpenConciergeWithQuery }: HeroSearchProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<HeroSearchResponse | null>(null);

  async function executeSearch(searchText: string) {
    const trimmed = searchText.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    setLoading(true);
    try {
      const response = await runHeroSearch(trimmed);
      setResult(response);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void executeSearch(query);
  }

  function handleClear() {
    setQuery('');
    setResult(null);
  }

  return (
    <section id="top" className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium tracking-wide text-blue-700">
            Digital Templates · Automation Kits · Turnkey Setup
          </p>
          <h1
            className="mt-3 font-display text-slate-900 font-bold tracking-tight"
            style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.5rem)', lineHeight: 1.1, textWrap: 'balance' }}
          >
            Production web kits built for teams that ship on schedule.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 leading-relaxed">
            Browse fixed-price templates, webhook automations, and launch packages—or ask our AI Connect search bar below for a grounded answer directly from our catalog and policies.
          </p>

          <form onSubmit={handleSubmit} className="mt-8">
            <div className="relative flex flex-col gap-2 rounded-xl border border-slate-300 bg-white p-2 shadow-sm transition-colors focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-700/15 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-3 px-2.5">
                <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                <label htmlFor="hero-ai-search" className="sr-only">
                  Search catalog and help center
                </label>
                <input
                  id="hero-ai-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search that answers — e.g. Which package fits a bakery under $500?"
                  className="w-full bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
                />
                {query && (
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Clear search"
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Searching</span>
                  </>
                ) : (
                  <span>Ask Studio</span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-slate-500">Try asking:</span>
            {SAMPLE_QUERIES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => void executeSearch(sample)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {result && (
          <div
            aria-live="polite"
            className="mx-auto mt-8 max-w-3xl rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6 text-left"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="text-slate-900 font-semibold">Grounded Answer</span>
                <span aria-hidden="true">·</span>
                <span>{result.mode === 'live' ? 'TensorPass AI Connect' : 'AI Connect Simulator'}</span>
                {result.toolsUsed.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {result.toolsUsed.map((t) => t.name).join(', ')}
                    </span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => onOpenConciergeWithQuery(result.query)}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Continue in Concierge
              </button>
            </div>

            <div className="mt-4 text-sm sm:text-base">
              <MarkdownText content={result.answer} />
            </div>

            {result.sources.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-200">
                <p className="text-xs font-medium text-slate-500 mb-2.5">
                  Matching sources (click to inspect):
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.sources.map((source) => (
                    <button
                      key={`${source.type}:${source.id}`}
                      type="button"
                      onClick={() => onSelectSource(source)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-blue-700 hover:text-blue-700 cursor-pointer"
                    >
                      <span>{source.label}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500 font-mono text-[11px]">{source.meta}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
