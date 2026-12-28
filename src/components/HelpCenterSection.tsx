import { ChevronDown, Search, X } from 'lucide-react';
import { DOC_ARTICLES } from '../data/docs';

interface HelpCenterSectionProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  openDocId: string | null;
  onToggleDoc: (id: string) => void;
}

const DOC_CATEGORIES = ['All', 'Billing', 'Delivery', 'Technical', 'Support', 'Scope', 'Legal'];

export function HelpCenterSection({
  searchQuery,
  onSearchQueryChange,
  selectedCategory,
  onSelectCategory,
  openDocId,
  onToggleDoc,
}: HelpCenterSectionProps) {
  const lowerQuery = searchQuery.trim().toLowerCase();

  const filteredDocs = DOC_ARTICLES.filter((article) => {
    if (selectedCategory !== 'All' && article.category !== selectedCategory) return false;
    if (!lowerQuery) return true;
    return (
      article.title.toLowerCase().includes(lowerQuery) ||
      article.category.toLowerCase().includes(lowerQuery) ||
      article.content.toLowerCase().includes(lowerQuery)
    );
  });

  return (
    <section id="help-center" className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-18">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Help Center &amp; Policies
            </h2>
            <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
              Clear answers on deposits, refunds, revisions, hosting handoff, and post-launch support. Both our search bar and Concierge retrieve directly from these 12 articles.
            </p>

            <div className="mt-6 relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <label htmlFor="faq-filter-input" className="sr-only">
                Filter help center articles
              </label>
              <input
                id="faq-filter-input"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Filter policies, e.g. refund, deposit..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchQueryChange('')}
                  aria-label="Clear policy filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter FAQ by topic">
              {DOC_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectCategory(category)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8">
            {filteredDocs.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
                <p className="text-sm text-slate-700">No help articles matched "{searchQuery}".</p>
                <button
                  type="button"
                  onClick={() => {
                    onSearchQueryChange('');
                    onSelectCategory('All');
                  }}
                  className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  Show all 12 articles
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {filteredDocs.map((article) => {
                  const isOpen = openDocId === article.id;
                  return (
                    <div
                      key={article.id}
                      id={`doc-article-${article.id}`}
                      className={isOpen ? 'bg-slate-50/70' : ''}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`doc-panel-${article.id}`}
                        onClick={() => onToggleDoc(article.id)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                      >
                        <div>
                          <span className="text-xs font-medium text-slate-500">
                            {article.category}
                          </span>
                          <h3 className="mt-0.5 font-display text-base font-semibold text-slate-900">
                            {article.title}
                          </h3>
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                            isOpen ? 'rotate-180 text-blue-700' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {isOpen && (
                        <div
                          id={`doc-panel-${article.id}`}
                          className="px-5 pb-5 pt-1 text-sm text-slate-600 leading-relaxed"
                        >
                          {article.content}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
