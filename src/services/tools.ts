import type { ToolDefinition, ToolSource } from '@tensorpass/aiconnect';
import { CATALOG_ITEMS, type CatalogCategory, type CatalogItem } from '../data/catalog';
import { DOC_ARTICLES, type DocArticle } from '../data/docs';

export interface SearchCatalogArgs {
  query: string;
  category?: CatalogCategory | string;
  maxPrice?: number;
}

export interface SearchCatalogResult {
  query: string;
  filters: {
    category?: string;
    maxPrice?: number;
  };
  count: number;
  items: CatalogItem[];
}

export interface SearchDocsResult {
  query: string;
  count: number;
  articles: DocArticle[];
}

export interface GetItemDetailsResult {
  found: boolean;
  item?: CatalogItem;
  error?: string;
}

export interface TicketDraft {
  ticketId: string;
  name: string;
  email: string;
  topic: string;
  summary: string;
  createdAt: string;
  estimatedResponse: string;
  clipboardText: string;
}

export interface DraftTicketResult {
  created: boolean;
  ticket?: TicketDraft;
  error?: string;
}

const STOPWORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'about',
  'can',
  'do',
  'does',
  'fits',
  'fit',
  'for',
  'get',
  'have',
  'how',
  'i',
  'in',
  'is',
  'it',
  'me',
  'my',
  'need',
  'of',
  'on',
  'or',
  'our',
  'package',
  'packages',
  'show',
  'tell',
  'that',
  'the',
  'this',
  'to',
  'under',
  'below',
  'less',
  'than',
  'what',
  'which',
  'with',
  'work',
  'works',
  'you',
  'your',
]);

const CATALOG_SYNONYMS: Record<string, string[]> = {
  bakery: ['bakery', 'cafe', 'patisserie', 'bread', 'pastry', 'crumb', 'hearth', 'menu', 'pickup'],
  cafe: ['cafe', 'coffee', 'bakery', 'hearth', 'pickup', 'menu'],
  restaurant: ['bakery', 'cafe', 'menu', 'pickup', 'local'],
  shop: ['shop', 'storefront', 'retail', 'local', 'bakery'],
  saas: ['saas', 'software', 'b2b', 'fintech', 'pricing', 'changelog', 'ledgerline'],
  portfolio: ['portfolio', 'agency', 'architecture', 'studio', 'case study', 'atelier'],
  automation: ['automation', 'webhook', 'workflow', 'kit', 'sync', 'triage'],
  invoice: ['invoice', 'accounting', 'xero', 'quickbooks', 'stripe', 'receipt', 'pdf'],
  crm: ['crm', 'hubspot', 'lead', 'slack', 'triage', 'inbox'],
  booking: ['booking', 'calendar', 'calendly', 'cal.com', 'sms', 'reminder', 'appointment'],
  custom: ['custom', 'flagship', 'sprint', 'agency', 'branded'],
};

const DOC_SYNONYMS: Record<string, string[]> = {
  refund: ['refund', 'refunds', 'money back', 'return', 'cancel', 'cancellation'],
  deposit: ['deposit', 'upfront', 'split', 'milestone', '50%'],
  revision: ['revision', 'revisions', 'edits', 'changes', 'feedback', 'rounds'],
  delivery: ['delivery', 'timeline', 'timelines', 'turnaround', 'long', 'days', 'ship'],
  hosting: ['hosting', 'handoff', 'deploy', 'vercel', 'github', 'netlify', 'domain', 'dns'],
  custom: ['custom', 'erp', 'bespoke', 'add-on', 'scope'],
  bug: ['bug', 'bugs', 'fix', 'fixes', 'warranty', 'broken', 'defect'],
  license: ['license', 'licensing', 'usage', 'client', 'commercial', 'resell', 'seats'],
  support: ['support', 'hours', 'sla', 'respond', 'response', 'schedule', 'time'],
  payment: ['payment', 'payments', 'pay', 'card', 'stripe', 'ach', 'apple pay', 'invoice', 'vat'],
  browser: ['browser', 'browsers', 'chrome', 'safari', 'react', 'node', 'stack', 'typescript'],
  maintenance: ['maintenance', 'retainer', 'monthly', 'ongoing', 'care', 'updates'],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9$.-]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function expandTokens(tokens: string[], dictionary: Record<string, string[]>): string[] {
  const expanded = new Set(tokens);
  for (const token of tokens) {
    for (const [root, group] of Object.entries(dictionary)) {
      if (token === root || group.some((word) => word.includes(token) || token.includes(word))) {
        expanded.add(root);
        for (const word of group) {
          expanded.add(word);
        }
      }
    }
  }
  return Array.from(expanded);
}

function normalizeCategory(category?: string): CatalogCategory | undefined {
  if (!category) return undefined;
  const lower = category.trim().toLowerCase();
  if (lower.includes('template')) return 'Templates';
  if (lower.includes('automation') || lower.includes('kit')) return 'Automation Kits';
  if (lower.includes('setup') || lower.includes('package')) return 'Setup Packages';
  return undefined;
}

export function search_catalog(
  query: string,
  category?: string,
  maxPrice?: number
): SearchCatalogResult {
  const normalizedCategory = normalizeCategory(category);
  const tokens = tokenize(query);
  const expandedTokens = expandTokens(tokens, CATALOG_SYNONYMS);

  const candidates = CATALOG_ITEMS.filter((item) => {
    if (normalizedCategory && item.category !== normalizedCategory) return false;
    if (typeof maxPrice === 'number' && Number.isFinite(maxPrice) && item.price > maxPrice) {
      return false;
    }
    return true;
  });

  if (tokens.length === 0) {
    const sorted = [...candidates].sort((a, b) => a.price - b.price);
    return {
      query,
      filters: {
        ...(normalizedCategory ? { category: normalizedCategory } : {}),
        ...(typeof maxPrice === 'number' ? { maxPrice } : {}),
      },
      count: sorted.length,
      items: sorted,
    };
  }

  const scored = candidates
    .map((item) => {
      const haystack = [
        item.id,
        item.name,
        item.category,
        item.summary,
        ...item.features,
      ]
        .join(' ')
        .toLowerCase();

      let score = 0;
      for (const token of tokens) {
        if (item.name.toLowerCase().includes(token)) score += 6;
        if (item.category.toLowerCase().includes(token)) score += 4;
        if (item.summary.toLowerCase().includes(token)) score += 4;
        if (item.features.some((f) => f.toLowerCase().includes(token))) score += 3;
        if (haystack.includes(token)) score += 1;
      }

      for (const syn of expandedTokens) {
        if (haystack.includes(syn)) score += 1.5;
      }

      if (query.toLowerCase().includes('package') && item.category === 'Setup Packages') {
        score += 3;
      }
      if (query.toLowerCase().includes('template') && item.category === 'Templates') {
        score += 3;
      }
      if (
        (query.toLowerCase().includes('kit') || query.toLowerCase().includes('automation')) &&
        item.category === 'Automation Kits'
      ) {
        score += 3;
      }

      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.price - b.item.price);

  const items =
    scored.length > 0
      ? scored.map((s) => s.item)
      : typeof maxPrice === 'number' || normalizedCategory
        ? [...candidates].sort((a, b) => a.price - b.price)
        : [];

  return {
    query,
    filters: {
      ...(normalizedCategory ? { category: normalizedCategory } : {}),
      ...(typeof maxPrice === 'number' ? { maxPrice } : {}),
    },
    count: items.length,
    items,
  };
}

export function search_docs(query: string): SearchDocsResult {
  const tokens = tokenize(query);
  const expandedTokens = expandTokens(tokens, DOC_SYNONYMS);

  if (tokens.length === 0) {
    return {
      query,
      count: DOC_ARTICLES.length,
      articles: DOC_ARTICLES,
    };
  }

  const scored = DOC_ARTICLES.map((article) => {
    const titleLower = article.title.toLowerCase();
    const categoryLower = article.category.toLowerCase();
    const contentLower = article.content.toLowerCase();
    const idLower = article.id.toLowerCase();

    let score = 0;
    for (const token of tokens) {
      if (idLower.includes(token)) score += 8;
      if (titleLower.includes(token)) score += 7;
      if (categoryLower.includes(token)) score += 3;
      if (contentLower.includes(token)) score += 2;
    }

    for (const syn of expandedTokens) {
      if (titleLower.includes(syn)) score += 3;
      if (contentLower.includes(syn)) score += 1;
    }

    return { article, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return {
    query,
    count: scored.length,
    articles: scored.slice(0, 4).map((s) => s.article),
  };
}

export function get_item_details(id: string): GetItemDetailsResult {
  const cleanId = id.trim().toLowerCase();
  const item = CATALOG_ITEMS.find(
    (entry) =>
      entry.id.toLowerCase() === cleanId ||
      entry.name.toLowerCase() === cleanId ||
      entry.name.toLowerCase().includes(cleanId)
  );

  if (!item) {
    return {
      found: false,
      error: `No catalog item found matching "${id}".`,
    };
  }

  return {
    found: true,
    item,
  };
}

export function draft_ticket(
  name: string,
  email: string,
  topic: string,
  summary: string
): DraftTicketResult {
  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanTopic = topic.trim();
  const cleanSummary = summary.trim();

  if (!cleanName || !cleanEmail || !cleanTopic || !cleanSummary) {
    return {
      created: false,
      error: 'All ticket fields (name, email, topic, summary) are required.',
    };
  }

  const hashBase = `${cleanEmail}:${cleanTopic}:${cleanSummary}`;
  let hash = 0;
  for (let i = 0; i < hashBase.length; i += 1) {
    hash = (hash * 31 + hashBase.charCodeAt(i)) % 9000;
  }
  const ticketId = `KS-${1000 + hash}`;
  const createdAt = new Date().toISOString().slice(0, 10);
  const estimatedResponse = 'Within 1 business day (4 hours for active Setup Packages)';

  const clipboardText = [
    `Kestrel Studio Support Ticket Draft (${ticketId})`,
    `Date: ${createdAt}`,
    `Requester: ${cleanName} <${cleanEmail}>`,
    `Topic: ${cleanTopic}`,
    `Summary: ${cleanSummary}`,
    `Expected Response: ${estimatedResponse}`,
  ].join('\n');

  return {
    created: true,
    ticket: {
      ticketId,
      name: cleanName,
      email: cleanEmail,
      topic: cleanTopic,
      summary: cleanSummary,
      createdAt,
      estimatedResponse,
      clipboardText,
    },
  };
}

export const kestrelToolDefinitions: ToolDefinition[] = [
  {
    name: 'search_catalog',
    title: 'Search Catalog',
    description:
      'Search Kestrel Studio templates, automation kits, and setup packages by natural-language query, optional category, and optional maximum price in USD.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search keywords or customer use case (e.g. "bakery", "Stripe invoice", "SaaS").',
        },
        category: {
          type: 'string',
          enum: ['Templates', 'Automation Kits', 'Setup Packages'],
          description: 'Optional category filter.',
        },
        maxPrice: {
          type: 'number',
          description: 'Optional maximum price budget in USD.',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'search_docs',
    title: 'Search Help Center',
    description:
      'Search Kestrel Studio support documentation and policies (refunds, deposits, revisions, timelines, hosting handoff, licensing, warranty, maintenance).',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Policy or technical support question keywords.',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_item_details',
    title: 'Get Catalog Item Details',
    description:
      'Retrieve full pricing, turnaround days, summary, and feature checklist for a specific catalog item by ID.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'Catalog item ID (e.g. "pkg-local-shop-launch").',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'draft_ticket',
    title: 'Draft Support Ticket',
    description:
      'Create a structured Kestrel Studio support or custom scoping ticket draft ready to copy and send.',
    annotations: { readOnlyHint: false, idempotentHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Requester full name.' },
        email: { type: 'string', description: 'Requester contact email.' },
        topic: { type: 'string', description: 'Short subject or topic for the ticket.' },
        summary: { type: 'string', description: 'Concise description of request or issue.' },
      },
      required: ['name', 'email', 'topic', 'summary'],
    },
  },
];

export function createKestrelToolSource(): ToolSource {
  return {
    async listTools() {
      return kestrelToolDefinitions;
    },
    async callTool(name, args) {
      if (name === 'search_catalog') {
        const query = typeof args.query === 'string' ? args.query : '';
        const category = typeof args.category === 'string' ? args.category : undefined;
        const maxPrice = typeof args.maxPrice === 'number' ? args.maxPrice : undefined;
        return JSON.stringify(search_catalog(query, category, maxPrice));
      }

      if (name === 'search_docs') {
        const query = typeof args.query === 'string' ? args.query : '';
        return JSON.stringify(search_docs(query));
      }

      if (name === 'get_item_details') {
        const id = typeof args.id === 'string' ? args.id : '';
        return JSON.stringify(get_item_details(id));
      }

      if (name === 'draft_ticket') {
        const requesterName = typeof args.name === 'string' ? args.name : '';
        const email = typeof args.email === 'string' ? args.email : '';
        const topic = typeof args.topic === 'string' ? args.topic : '';
        const summary = typeof args.summary === 'string' ? args.summary : '';
        return JSON.stringify(draft_ticket(requesterName, email, topic, summary));
      }

      return JSON.stringify({ error: `Unknown tool: ${name}` });
    },
  };
}
