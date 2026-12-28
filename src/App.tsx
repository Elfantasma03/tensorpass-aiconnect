import { useState } from 'react';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';
import { AiConnectSection } from './components/AiConnectSection';
import { CatalogSection, type BudgetOption } from './components/CatalogSection';
import { ConciergeDrawer } from './components/ConciergeDrawer';
import { Header } from './components/Header';
import { HelpCenterSection } from './components/HelpCenterSection';
import { HeroSearch } from './components/HeroSearch';
import type { CatalogCategory, CatalogItem } from './data/catalog';
import { aiConnectClient, type SourceReference } from './services/aiConnect';

function StorefrontApp() {
  const [selectedCategory, setSelectedCategory] = useState<CatalogCategory | 'All'>('All');
  const [maxBudget, setMaxBudget] = useState<BudgetOption>('all');
  const [highlightedItemId, setHighlightedItemId] = useState<string | null>(null);

  const [docSearchQuery, setDocSearchQuery] = useState('');
  const [docCategory, setDocCategory] = useState('All');
  const [openDocId, setOpenDocId] = useState<string | null>('refund-policy');

  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [seededPrompt, setSeededPrompt] = useState<{ id: number; text: string } | null>(null);

  function handleOpenConciergeWithText(text: string) {
    setConciergeOpen(true);
    setSeededPrompt({ id: Date.now(), text });
  }

  function handleAskAboutItem(item: CatalogItem) {
    handleOpenConciergeWithText(
      `Tell me about ${item.name} (${item.id}) — what is included, pricing, and turnaround?`
    );
  }

  function handleSelectSource(source: SourceReference) {
    if (source.type === 'catalog') {
      setSelectedCategory('All');
      setMaxBudget('all');
      setHighlightedItemId(source.id);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(`catalog-item-${source.id}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      window.setTimeout(() => {
        setHighlightedItemId((current) => (current === source.id ? null : current));
      }, 3500);
      return;
    }

    setDocSearchQuery('');
    setDocCategory('All');
    setOpenDocId(source.id);
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`doc-article-${source.id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  function handleToggleDoc(id: string) {
    setOpenDocId((current) => (current === id ? null : id));
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header onOpenConcierge={() => setConciergeOpen(true)} />

      <main className="flex-1">
        <HeroSearch
          onSelectSource={handleSelectSource}
          onOpenConciergeWithQuery={handleOpenConciergeWithText}
        />

        <CatalogSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          maxBudget={maxBudget}
          onSelectBudget={setMaxBudget}
          highlightedItemId={highlightedItemId}
          onAskConcierge={handleAskAboutItem}
        />

        <HelpCenterSection
          searchQuery={docSearchQuery}
          onSearchQueryChange={setDocSearchQuery}
          selectedCategory={docCategory}
          onSelectCategory={setDocCategory}
          openDocId={openDocId}
          onToggleDoc={handleToggleDoc}
        />

        <AiConnectSection onOpenConcierge={() => setConciergeOpen(true)} />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <p className="font-medium text-slate-700">
            Kestrel Studio — Fictional digital product &amp; agency storefront demo
          </p>
          <div className="flex items-center gap-5">
            <a href="#catalog" className="hover:text-slate-900">
              Catalog
            </a>
            <a href="#help-center" className="hover:text-slate-900">
              Help Center
            </a>
            <button
              type="button"
              onClick={() => setConciergeOpen(true)}
              className="hover:text-slate-900 cursor-pointer"
            >
              Support Concierge
            </button>
          </div>
        </div>
      </footer>

      <ConciergeDrawer
        open={conciergeOpen}
        onOpenChange={setConciergeOpen}
        seededPrompt={seededPrompt}
        onSelectSource={handleSelectSource}
      />
    </div>
  );
}

export default function App() {
  return (
    <AiConnectProvider client={aiConnectClient}>
      <StorefrontApp />
    </AiConnectProvider>
  );
}
