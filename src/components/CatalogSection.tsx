import { useState } from 'react';
import { MessageSquare, X } from 'lucide-react';
import {
  CATALOG_CATEGORIES,
  CATALOG_ITEMS,
  type CatalogCategory,
  type CatalogItem,
} from '../data/catalog';

export type BudgetOption = 'all' | 200 | 500 | 1000;

interface CatalogSectionProps {
  selectedCategory: CatalogCategory | 'All';
  onSelectCategory: (category: CatalogCategory | 'All') => void;
  maxBudget: BudgetOption;
  onSelectBudget: (budget: BudgetOption) => void;
  highlightedItemId: string | null;
  onAskConcierge: (item: CatalogItem) => void;
}

const BUDGET_OPTIONS: Array<{ label: string; value: BudgetOption }> = [
  { label: 'Any budget', value: 'all' },
  { label: 'Under $200', value: 200 },
  { label: 'Under $500', value: 500 },
  { label: 'Under $1,000', value: 1000 },
];

function CatalogPreviewGraphic({ item }: { item: CatalogItem }) {
  if (item.category === 'Templates') {
    return (
      <div className="relative h-36 w-full overflow-hidden border-b border-slate-200 bg-slate-100/80 p-4">
        <div className="mx-auto h-full w-full rounded-t-md border border-slate-200 bg-white p-3 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="h-2 w-14 rounded-xs bg-slate-800" />
            <div className="flex gap-1.5">
              <div className="h-1.5 w-6 rounded-xs bg-slate-200" />
              <div className="h-1.5 w-6 rounded-xs bg-slate-200" />
              <div className="h-1.5 w-6 rounded-xs bg-blue-700" />
            </div>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <div className="col-span-2 space-y-1.5">
              <div className="h-2.5 w-4/5 rounded-xs bg-slate-900" />
              <div className="h-1.5 w-full rounded-xs bg-slate-200" />
              <div className="h-1.5 w-3/4 rounded-xs bg-slate-200" />
            </div>
            <div className="h-12 rounded-xs border border-slate-200 bg-slate-50" />
          </div>
        </div>
      </div>
    );
  }

  if (item.category === 'Automation Kits') {
    return (
      <div className="relative flex h-36 w-full items-center justify-center overflow-hidden border-b border-slate-200 bg-slate-100/80 px-5">
        <svg viewBox="0 0 280 84" fill="none" className="w-full max-w-[260px]" aria-hidden="true">
          <rect x="4" y="22" width="68" height="40" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
          <rect x="14" y="34" width="32" height="5" rx="2" fill="#0F172A" />
          <rect x="14" y="45" width="44" height="4" rx="2" fill="#94A3B8" />
          <path d="M72 42H104" stroke="#1D4ED8" strokeWidth="1.75" strokeDasharray="3 3" />
          <circle cx="104" cy="42" r="2.5" fill="#1D4ED8" />
          <rect x="106" y="18" width="68" height="48" rx="6" fill="#FFFFFF" stroke="#1D4ED8" />
          <rect x="116" y="32" width="40" height="5" rx="2" fill="#1D4ED8" />
          <rect x="116" y="44" width="48" height="4" rx="2" fill="#CBD5E1" />
          <path d="M174 42H206" stroke="#1D4ED8" strokeWidth="1.75" strokeDasharray="3 3" />
          <circle cx="206" cy="42" r="2.5" fill="#1D4ED8" />
          <rect x="208" y="22" width="68" height="40" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
          <rect x="218" y="34" width="36" height="5" rx="2" fill="#0F172A" />
          <rect x="218" y="45" width="44" height="4" rx="2" fill="#94A3B8" />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative flex h-36 w-full items-center justify-center overflow-hidden border-b border-slate-200 bg-slate-100/80 px-5">
      <div className="grid w-full max-w-[260px] grid-cols-2 gap-2.5">
        <div className="rounded-md border border-slate-200 bg-white p-2.5">
          <div className="h-2 w-12 rounded-xs bg-blue-700" />
          <div className="mt-2 h-1.5 w-full rounded-xs bg-slate-200" />
          <div className="mt-1 h-1.5 w-4/5 rounded-xs bg-slate-200" />
          <div className="mt-2.5 h-3 w-10 rounded-xs bg-slate-900" />
        </div>
        <div className="rounded-md border border-slate-200 bg-white p-2.5">
          <div className="h-2 w-14 rounded-xs bg-slate-800" />
          <div className="mt-2 h-1.5 w-full rounded-xs bg-slate-200" />
          <div className="mt-1 h-1.5 w-3/4 rounded-xs bg-slate-200" />
          <div className="mt-2.5 h-3 w-12 rounded-xs bg-slate-100 border border-slate-200" />
        </div>
      </div>
    </div>
  );
}

export function CatalogSection({
  selectedCategory,
  onSelectCategory,
  maxBudget,
  onSelectBudget,
  highlightedItemId,
  onAskConcierge,
}: CatalogSectionProps) {
  const [inspectedItem, setInspectedItem] = useState<CatalogItem | null>(null);

  const filteredItems = CATALOG_ITEMS.filter((item) => {
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (maxBudget !== 'all' && item.price > maxBudget) return false;
    return true;
  });

  return (
    <section id="catalog" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-18">
      <div className="flex flex-col gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Product &amp; Setup Catalog
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Fixed-scope templates, tested webhook kits, and turnkey setup packages with transparent pricing and turnaround days.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div
            role="tablist"
            aria-label="Filter catalog by category"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {(['All', ...CATALOG_CATEGORIES] as const).map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCategory(category)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by maximum budget">
          <span className="text-xs font-medium text-slate-500 mr-1">Max budget:</span>
          {BUDGET_OPTIONS.map((option) => {
            const active = maxBudget === option.value;
            return (
              <button
                key={String(option.value)}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectBudget(option.value)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-blue-700 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 tabular-nums">
          Showing {filteredItems.length} of {CATALOG_ITEMS.length} items
        </p>
      </div>

      {filteredItems.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            No items match both your category and budget filter.
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('All');
              onSelectBudget('all');
            }}
            className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            Reset catalog filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const isHighlighted = highlightedItemId === item.id;
            return (
              <article
                key={item.id}
                id={`catalog-item-${item.id}`}
                className={`flex flex-col overflow-hidden rounded-xl border bg-white transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm ${
                  isHighlighted
                    ? 'border-blue-700 ring-2 ring-blue-700/20'
                    : 'border-slate-200'
                }`}
              >
                <CatalogPreviewGraphic item={item} />

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-600">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {item.turnaroundDays}-day turnaround
                    </span>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold text-slate-900">
                      {item.name}
                    </h3>
                    <span className="font-mono text-base font-semibold text-slate-900 tabular-nums shrink-0">
                      ${item.price}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.summary}
                  </p>

                  <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                    {item.features.slice(0, 3).map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 rounded-full bg-slate-400 shrink-0" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onAskConcierge(item)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ask Concierge about this</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectedItem(item)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {inspectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="item-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-xs"
          onClick={() => setInspectedItem(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs text-slate-500">
                  {inspectedItem.category} ·{' '}
                  <span className="font-mono tabular-nums">
                    {inspectedItem.turnaroundDays}-day turnaround
                  </span>
                </p>
                <h3
                  id="item-detail-title"
                  className="mt-1 font-display text-xl font-bold text-slate-900"
                >
                  {inspectedItem.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedItem(null)}
                aria-label="Close item details"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-slate-500">Fixed price</span>
                <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  ${inspectedItem.price}
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                {inspectedItem.summary}
              </p>

              <h4 className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Included Deliverables
              </h4>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
                {inspectedItem.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-blue-700 shrink-0" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setInspectedItem(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = inspectedItem;
                  setInspectedItem(null);
                  onAskConcierge(target);
                }}
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 cursor-pointer"
              >
                Ask Concierge about this
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
