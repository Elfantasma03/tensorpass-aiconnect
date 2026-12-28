import {
  AiConnect,
  answeringState,
  finalAnswer,
  runConversation,
  type ChatMessage,
  type ToolCall,
  type ToolSource,
} from '@tensorpass/aiconnect';
import { McpToolSource } from '@tensorpass/aiconnect/mcp';
import { CATALOG_ITEMS, type CatalogCategory, type CatalogItem } from '../data/catalog';
import { DOC_ARTICLES, type DocArticle } from '../data/docs';
import {
  createKestrelToolSource,
  type DraftTicketResult,
  type GetItemDetailsResult,
  type SearchCatalogResult,
  type SearchDocsResult,
  type TicketDraft,
} from './tools';

export const KESTREL_SYSTEM_PROMPT = [
  'You are the Kestrel Studio Storefront & Support Concierge.',
  'Answer strictly and exclusively from the results returned by the Kestrel Studio tools: search_catalog, search_docs, get_item_details, and draft_ticket.',
  'Never invent prices, turnaround timelines, features, or store policies that do not appear in tool results.',
  'When recommending catalog items or citing policies, mention exact names, USD prices, and turnaround days.',
  'If the visitor wants to open a support ticket, custom request, or refund inquiry, collect or confirm their name, email, topic, and summary, then call draft_ticket.',
  'If a question is unrelated to Kestrel Studio products, setup services, store policies, or support tickets (such as weather, trivia, general coding homework, or off-topic chat), politely decline and offer to help with the catalog, policies, or drafting a ticket instead.',
].join(' ');

const rawSiteKey = import.meta.env.VITE_TENSORPASS_SITE_KEY?.trim() ?? '';
const rawMcpUrl = import.meta.env.VITE_MCP_URL?.trim() ?? '';

export const hasConfiguredSiteKey = Boolean(
  rawSiteKey && rawSiteKey !== 'tpk_your_site_key_here'
);

export const hasConfiguredMcpUrl = Boolean(
  rawMcpUrl && !rawMcpUrl.includes('your-mcp-endpoint.example')
);

export const aiConnectClient = new AiConnect(
  hasConfiguredSiteKey ? { siteKey: rawSiteKey } : undefined
);

const localToolSource = createKestrelToolSource();

export function getActiveToolSource(): ToolSource {
  if (hasConfiguredMcpUrl) {
    const remoteMcp = new McpToolSource(rawMcpUrl, 'Kestrel Studio');
    return {
      async listTools(options) {
        try {
          const tools = await remoteMcp.listTools(options);
          if (tools.length > 0) return tools;
        } catch {
          // Fall back to built-in client tool source when remote MCP is unreachable.
        }
        return localToolSource.listTools(options);
      },
      async callTool(name, args, options) {
        try {
          return await remoteMcp.callTool(name, args, options);
        } catch {
          return localToolSource.callTool(name, args, options);
        }
      },
    };
  }
  return localToolSource;
}

export interface SourceReference {
  type: 'catalog' | 'doc';
  id: string;
  label: string;
  meta: string;
}

export interface ExecutedToolLog {
  name: string;
  arguments: Record<string, unknown>;
}

export interface HeroSearchResponse {
  query: string;
  answer: string;
  sources: SourceReference[];
  toolsUsed: ExecutedToolLog[];
  mode: 'live' | 'simulator';
}

export interface ConciergeMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: SourceReference[];
  toolsUsed?: ExecutedToolLog[];
  ticketDraft?: TicketDraft;
  mode?: 'live' | 'simulator';
}

const DOMAIN_HINTS = [
  'kestrel',
  'template',
  'templates',
  'bakery',
  'hearth',
  'saas',
  'ledgerline',
  'portfolio',
  'atelier',
  'automation',
  'kit',
  'kits',
  'invoice',
  'inbox',
  'triage',
  'booking',
  'sms',
  'package',
  'packages',
  'setup',
  'shop',
  'sprint',
  'revenue',
  'price',
  'cost',
  'budget',
  'under',
  'refund',
  'deposit',
  'revision',
  'delivery',
  'timeline',
  'turnaround',
  'hosting',
  'handoff',
  'vercel',
  'github',
  'custom',
  'bug',
  'warranty',
  'license',
  'licensing',
  'support',
  'hours',
  'payment',
  'stripe',
  'browser',
  'maintenance',
  'retainer',
  'ticket',
  'compare',
  'help',
  'policy',
  'policies',
  'store',
  'cafe',
  'crm',
  'webhook',
  'xero',
  'quickbooks',
];

const OFF_TOPIC_PATTERNS = [
  /\bweather\b/i,
  /\bforecast\b/i,
  /\bpoem\b/i,
  /\bjoke\b/i,
  /\bsports?\b/i,
  /\bworld cup\b/i,
  /\belection\b/i,
  /\bpresident\b/i,
  /\bstock\s+price\b/i,
  /\bcrypto\b/i,
  /\bbitcoin\b/i,
  /\bsolve\s+\d/i,
  /\bcapital\s+of\b/i,
  /\brecipe\s+for\b/i,
  /\bwho\s+won\b/i,
];

function isOffTopic(text: string): boolean {
  const lower = text.toLowerCase();
  if (lower.includes('@')) return false;
  const hasDomainHint = DOMAIN_HINTS.some((hint) => lower.includes(hint));
  if (hasDomainHint) return false;

  if (OFF_TOPIC_PATTERNS.some((pattern) => pattern.test(text))) {
    return true;
  }

  // General short greetings are welcome, otherwise flag unrelated questions
  const greetingPattern = /^(hi|hello|hey|good\s+(morning|afternoon|evening)|thanks|thank\s+you)\b/i;
  if (greetingPattern.test(text.trim())) return false;

  return text.trim().split(/\s+/).length >= 3;
}

function parseMaxPrice(query: string): number | undefined {
  const match = query.match(
    /(?:under|below|less\s+than|max(?:imum)?|budget(?:\s+of)?|<=?)\s*\$?\s*(\d{2,5})/i
  );
  if (!match) return undefined;
  const value = Number(match[1]);
  return Number.isFinite(value) ? value : undefined;
}

function parseCategory(query: string): CatalogCategory | undefined {
  const lower = query.toLowerCase();
  if (/\btemplates?\b/.test(lower)) return 'Templates';
  if (/\b(automation\s*kits?|kits?|workflows?)\b/.test(lower)) return 'Automation Kits';
  if (/\b(setup\s*packages?|packages?)\b/.test(lower)) return 'Setup Packages';
  return undefined;
}

function extractSourcesFromToolOutput(
  toolName: string,
  rawResult: string,
  sourcesMap: Map<string, SourceReference>,
  onTicket?: (ticket: TicketDraft) => void
) {
  try {
    const parsed = JSON.parse(rawResult) as Record<string, unknown>;

    if (toolName === 'search_catalog' && Array.isArray(parsed.items)) {
      const items = parsed.items as CatalogItem[];
      for (const item of items.slice(0, 4)) {
        sourcesMap.set(`catalog:${item.id}`, {
          type: 'catalog',
          id: item.id,
          label: item.name,
          meta: `${item.category} · $${item.price}`,
        });
      }
    } else if (toolName === 'get_item_details' && parsed.found && parsed.item) {
      const item = parsed.item as CatalogItem;
      sourcesMap.set(`catalog:${item.id}`, {
        type: 'catalog',
        id: item.id,
        label: item.name,
        meta: `${item.category} · $${item.price}`,
      });
    } else if (toolName === 'search_docs' && Array.isArray(parsed.articles)) {
      const articles = parsed.articles as DocArticle[];
      for (const article of articles.slice(0, 3)) {
        sourcesMap.set(`doc:${article.id}`, {
          type: 'doc',
          id: article.id,
          label: article.title,
          meta: `${article.category} FAQ`,
        });
      }
    } else if (toolName === 'draft_ticket' && parsed.created && parsed.ticket && onTicket) {
      onTicket(parsed.ticket as TicketDraft);
    }
  } catch {
    // Ignore non-JSON tool outputs safely
  }
}

function extractTicketDetails(
  userText: string,
  priorTurns: ConciergeMessage[]
): {
  wantsTicket: boolean;
  name?: string;
  email?: string;
  topic?: string;
  summary?: string;
} {
  const recentAssistantAskedForTicket =
    priorTurns.length > 0 &&
    priorTurns[priorTurns.length - 1].role === 'assistant' &&
    /name|email|draft\s+(?:a|your)\s+(?:support\s+)?ticket/i.test(
      priorTurns[priorTurns.length - 1].content
    );

  const emailRegex = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  const emailMatch = userText.match(emailRegex);
  const explicitTicketIntent =
    /\b(ticket|draft\s+(?:a|an)?\s*ticket|open\s+(?:a|an)?\s*ticket|submit\s+(?:a|an)?\s*ticket|file\s+(?:a|an)?\s*ticket|contact\s+support|custom\s+quote)\b/i.test(
      userText
    );

  const wantsTicket = explicitTicketIntent || (recentAssistantAskedForTicket && Boolean(emailMatch));
  if (!wantsTicket) {
    return { wantsTicket: false };
  }

  // Search across current message and recent user messages for details
  const combinedUserContext = [
    ...priorTurns.filter((m) => m.role === 'user').slice(-2).map((m) => m.content),
    userText,
  ].join('\n');

  const email = (userText.match(emailRegex) ?? combinedUserContext.match(emailRegex))?.[0];

  // Try structured "Name: ..." or "for Name <email>" or "I'm Name"
  let name: string | undefined;
  const labeledName = userText.match(/\bname\s*:\s*([A-Za-z][A-Za-z\s.'-]{1,40})/i);
  const forName = userText.match(/\bfor\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})\b/);
  const imName = userText.match(/\b(?:i am|i'm|my name is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})\b/i);
  const beforeEmailName = email
    ? userText
        .slice(0, userText.indexOf(email))
        .replace(/[<,(]+$/g, '')
        .match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})\s*$/)
    : null;

  name =
    labeledName?.[1]?.trim() ||
    forName?.[1]?.trim() ||
    imName?.[1]?.trim() ||
    beforeEmailName?.[1]?.trim();

  // If user wrote "Maya Chen, maya@..." at start of line
  if (!name && email) {
    const leadingChunk = userText.split(email)[0]?.replace(/[,<\(\-:]+/g, ' ').trim();
    const words = leadingChunk?.split(/\s+/).filter(Boolean) ?? [];
    if (words.length >= 1 && words.length <= 3 && !/ticket|draft|email|about/i.test(leadingChunk)) {
      name = words.join(' ');
    }
  }

  const labeledTopic = userText.match(/\btopic\s*:\s*([^\n;]+)/i)?.[1]?.trim();
  const aboutTopic = userText.match(/\b(?:about|regarding|for|re)\s+([^,.!\n]{4,60})/i)?.[1]?.trim();
  const topic =
    labeledTopic ||
    (aboutTopic && !aboutTopic.includes('@') ? aboutTopic : undefined) ||
    (email ? 'Storefront & Package Inquiry' : undefined);

  const labeledSummary = userText.match(/\bsummary\s*:\s*([^\n]+)/i)?.[1]?.trim();
  const summary =
    labeledSummary ||
    userText
      .replace(emailRegex, '')
      .replace(/\b(draft|open|create|submit)\s+(a|an)?\s*(support\s+)?ticket\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

  return {
    wantsTicket: true,
    name,
    email,
    topic,
    summary: summary && summary.length >= 8 ? summary : topic,
  };
}

function isPolicyQuestion(query: string): boolean {
  return /\b(refund|deposit|revision|timeline|turnaround|how\s+long|hosting|handoff|deploy|vercel|github|custom|bug|warranty|licen[cs]e|support\s+hours|sla|payment|pay|stripe|ach|browser|stack|maintenance|retainer|policy|policies|terms)\b/i.test(
    query
  );
}

function isCatalogQuestion(query: string): boolean {
  return /\b(template|kit|package|bakery|cafe|saas|portfolio|automation|invoice|crm|booking|sms|shop|sprint|revenue|under\s*\$?\d+|below\s*\$?\d+|budget|price|cost|compare|which|recommend|fit|fits|all\s+items|catalog)\b/i.test(
    query
  );
}

async function callAndLogTool(
  toolSource: ToolSource,
  name: string,
  args: Record<string, unknown>,
  toolsUsed: ExecutedToolLog[],
  sourcesMap: Map<string, SourceReference>,
  onTicket?: (ticket: TicketDraft) => void
): Promise<string> {
  toolsUsed.push({ name, arguments: args });
  const raw = await toolSource.callTool(name, args);
  const text = typeof raw === 'string' ? raw : raw.map((p) => (p.type === 'text' ? p.text : '')).join('\n');
  extractSourcesFromToolOutput(name, text, sourcesMap, onTicket);
  return text;
}

async function simulateHeroSearch(query: string): Promise<HeroSearchResponse> {
  const toolSource = localToolSource;
  const toolsUsed: ExecutedToolLog[] = [];
  const sourcesMap = new Map<string, SourceReference>();

  if (isOffTopic(query)) {
    return {
      query,
      answer:
        "I can only answer questions about Kestrel Studio's catalog (templates, automation kits, and setup packages) and help center policies. Try asking about a package under $500, refund terms, or turnaround times.",
      sources: [],
      toolsUsed: [],
      mode: 'simulator',
    };
  }

  const maxPrice = parseMaxPrice(query);
  const category = parseCategory(query);
  const wantsPolicy = isPolicyQuestion(query);
  const wantsCatalog = isCatalogQuestion(query) || !wantsPolicy;

  let catalogResult: SearchCatalogResult | null = null;
  let docsResult: SearchDocsResult | null = null;
  let itemDetail: GetItemDetailsResult | null = null;

  if (wantsCatalog) {
    const rawCatalog = await callAndLogTool(
      toolSource,
      'search_catalog',
      {
        query,
        ...(category ? { category } : {}),
        ...(typeof maxPrice === 'number' ? { maxPrice } : {}),
      },
      toolsUsed,
      sourcesMap
    );
    catalogResult = JSON.parse(rawCatalog) as SearchCatalogResult;

    if (catalogResult.items.length > 0) {
      const topItem = catalogResult.items[0];
      const rawDetail = await callAndLogTool(
        toolSource,
        'get_item_details',
        { id: topItem.id },
        toolsUsed,
        sourcesMap
      );
      itemDetail = JSON.parse(rawDetail) as GetItemDetailsResult;
    }
  }

  if (wantsPolicy || (!catalogResult?.items.length && !wantsPolicy)) {
    const rawDocs = await callAndLogTool(
      toolSource,
      'search_docs',
      { query },
      toolsUsed,
      sourcesMap
    );
    docsResult = JSON.parse(rawDocs) as SearchDocsResult;
  }

  const answerParts: string[] = [];

  if (catalogResult && catalogResult.items.length > 0) {
    const primary = itemDetail?.item ?? catalogResult.items[0];
    const extras = catalogResult.items.slice(1, 3);
    answerParts.push(
      `**${primary.name}** (${primary.category}, **$${primary.price}**, ${primary.turnaroundDays}-day turnaround) is the closest fit: ${primary.summary}`
    );
    if (extras.length > 0) {
      const altList = extras
        .map((item) => `${item.name} ($${item.price}, ${item.turnaroundDays}d)`)
        .join(' and ');
      answerParts.push(`Other matching options: ${altList}.`);
    }
  }

  if (docsResult && docsResult.articles.length > 0) {
    const topDoc = docsResult.articles[0];
    answerParts.push(`**${topDoc.title}:** ${topDoc.content}`);
    if (docsResult.articles.length > 1 && !catalogResult?.items.length) {
      const secondDoc = docsResult.articles[1];
      answerParts.push(`**${secondDoc.title}:** ${secondDoc.content}`);
    }
  }

  if (answerParts.length === 0) {
    answerParts.push(
      'No catalog item or help center policy directly matched that query. Try filtering by Templates, Automation Kits, or Setup Packages, or open the Support Concierge to draft a custom request ticket.'
    );
  }

  return {
    query,
    answer: answerParts.join(' '),
    sources: Array.from(sourcesMap.values()),
    toolsUsed,
    mode: 'simulator',
  };
}

export async function runHeroSearch(query: string): Promise<HeroSearchResponse> {
  const cleanQuery = query.trim();
  if (!cleanQuery) {
    return {
      query: '',
      answer: 'Enter a question about templates, automation kits, pricing, or studio policies.',
      sources: [],
      toolsUsed: [],
      mode: 'simulator',
    };
  }

  const connection = answeringState(aiConnectClient.state);
  const toolSource = getActiveToolSource();

  if (connection) {
    const toolsUsed: ExecutedToolLog[] = [];
    const sourcesMap = new Map<string, SourceReference>();

    try {
      const messages: ChatMessage[] = [
        { role: 'system', content: `${KESTREL_SYSTEM_PROMPT} Keep search answers concise (2–4 sentences).` },
        { role: 'user', content: cleanQuery },
      ];

      const history = await runConversation({
        session: connection.session,
        messages,
        tools: toolSource,
        maxSteps: 4,
        onToolCall: (call: ToolCall) => {
          toolsUsed.push({ name: call.name, arguments: call.arguments });
        },
        onToolResult: (call: ToolCall, result: string) => {
          extractSourcesFromToolOutput(call.name, result, sourcesMap);
        },
      });

      const answerMsg = finalAnswer(history);
      if (answerMsg?.content) {
        return {
          query: cleanQuery,
          answer: answerMsg.content,
          sources: Array.from(sourcesMap.values()),
          toolsUsed,
          mode: 'live',
        };
      }
    } catch {
      // Automatically fall back to simulator if live AI Connect fails or is refused
    }
  }

  return simulateHeroSearch(cleanQuery);
}

async function simulateConciergeReply(
  priorTurns: ConciergeMessage[],
  userMessage: string
): Promise<ConciergeMessage> {
  const toolSource = localToolSource;
  const toolsUsed: ExecutedToolLog[] = [];
  const sourcesMap = new Map<string, SourceReference>();
  let ticketDraft: TicketDraft | undefined;

  if (isOffTopic(userMessage)) {
    return {
      id: crypto.randomUUID(),
      role: 'assistant',
      content:
        "I'm Kestrel Studio's support concierge, so I can only help with our website templates, automation kits, setup packages, store policies, or drafting a support ticket. Which product or policy can I check for you?",
      mode: 'simulator',
    };
  }

  // Greeting
  if (/^(hi|hello|hey|good\s+(morning|afternoon|evening))\b/i.test(userMessage.trim()) && userMessage.trim().split(/\s+/).length <= 4) {
    return {
      id: crypto.randomUUID(),
      role: 'assistant',
      content:
        'Welcome to Kestrel Studio. I can recommend templates, automation kits, or setup packages by budget, compare options, answer policy questions (refunds, deposits, handoff), or draft a support ticket for you.',
      mode: 'simulator',
    };
  }

  // Ticket drafting flow
  const ticketIntent = extractTicketDetails(userMessage, priorTurns);
  if (ticketIntent.wantsTicket) {
    if (!ticketIntent.name || !ticketIntent.email || !ticketIntent.topic) {
      const missing: string[] = [];
      if (!ticketIntent.name) missing.push('your full name');
      if (!ticketIntent.email) missing.push('your email address');
      if (!ticketIntent.topic) missing.push('a brief topic or project summary');

      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `I can draft that support ticket right away. Please reply with ${missing.join(', ')} (for example: "Alex Rivera, alex@example.com, custom Stripe pickup setup").`,
        mode: 'simulator',
      };
    }

    await callAndLogTool(
      toolSource,
      'draft_ticket',
      {
        name: ticketIntent.name,
        email: ticketIntent.email,
        topic: ticketIntent.topic,
        summary: ticketIntent.summary || ticketIntent.topic,
      },
      toolsUsed,
      sourcesMap,
      (draft) => {
        ticketDraft = draft;
      }
    );

    if (ticketDraft) {
      return {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `I've drafted support ticket **${ticketDraft.ticketId}** for ${ticketDraft.name}. Review the card below and copy it to your clipboard anytime.`,
        toolsUsed,
        ticketDraft,
        mode: 'simulator',
      };
    }
  }

  // Specific catalog item seed or direct item name mention
  const matchedByName = CATALOG_ITEMS.find((item) => {
    const lower = userMessage.toLowerCase();
    return (
      lower.includes(item.id.toLowerCase()) ||
      lower.includes(item.name.toLowerCase())
    );
  });

  if (matchedByName && !/\bcompare\b|\bvs\b/i.test(userMessage)) {
    const rawDetail = await callAndLogTool(
      toolSource,
      'get_item_details',
      { id: matchedByName.id },
      toolsUsed,
      sourcesMap
    );
    const detail = JSON.parse(rawDetail) as GetItemDetailsResult;
    const item = detail.item ?? matchedByName;

    // Also pull deposit/timeline policy when asked about setup or package
    let policyNote = '';
    if (isPolicyQuestion(userMessage) || item.category === 'Setup Packages') {
      const rawDocs = await callAndLogTool(
        toolSource,
        'search_docs',
        { query: item.category === 'Setup Packages' ? 'deposit revisions hosting' : userMessage },
        toolsUsed,
        sourcesMap
      );
      const docs = JSON.parse(rawDocs) as SearchDocsResult;
      if (docs.articles.length > 0) {
        policyNote = `\n\n**${docs.articles[0].title}:** ${docs.articles[0].content}`;
      }
    }

    const featuresList = item.features.map((f) => `- ${f}`).join('\n');
    return {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: `**${item.name}** (${item.category}) is **$${item.price}** with a **${item.turnaroundDays}-day turnaround**.\n\n${item.summary}\n\nIncluded deliverables:\n${featuresList}${policyNote}\n\nWould you like to compare it with another option or draft a kickoff ticket?`,
      sources: Array.from(sourcesMap.values()),
      toolsUsed,
      mode: 'simulator',
    };
  }

  // Comparison flow
  if (/\b(compare|difference|versus|vs\.?)\b/i.test(userMessage)) {
    const maxPrice = parseMaxPrice(userMessage);
    const category = parseCategory(userMessage);
    const rawCatalog = await callAndLogTool(
      toolSource,
      'search_catalog',
      {
        query: userMessage,
        ...(category ? { category } : {}),
        ...(typeof maxPrice === 'number' ? { maxPrice } : {}),
      },
      toolsUsed,
      sourcesMap
    );
    const catalog = JSON.parse(rawCatalog) as SearchCatalogResult;
    const itemsToCompare =
      catalog.items.length >= 2 ? catalog.items.slice(0, 3) : CATALOG_ITEMS.slice(0, 3);

    for (const item of itemsToCompare.slice(0, 2)) {
      await callAndLogTool(
        toolSource,
        'get_item_details',
        { id: item.id },
        toolsUsed,
        sourcesMap
      );
    }

    const lines = itemsToCompare.map(
      (item) =>
        `- **${item.name}** ($${item.price}, ${item.turnaroundDays}-day turnaround, ${item.category}): ${item.summary}`
    );

    return {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: `Here is how the closest Kestrel Studio options compare:\n\n${lines.join('\n')}\n\nLet me know your target launch timeline or budget if you want a specific pick.`,
      sources: Array.from(sourcesMap.values()),
      toolsUsed,
      mode: 'simulator',
    };
  }

  // Standard catalog + docs grounded response
  const maxPrice = parseMaxPrice(userMessage);
  const category = parseCategory(userMessage);
  const wantsPolicy = isPolicyQuestion(userMessage);
  const wantsCatalog = isCatalogQuestion(userMessage) || !wantsPolicy;

  const sections: string[] = [];

  if (wantsCatalog) {
    const rawCatalog = await callAndLogTool(
      toolSource,
      'search_catalog',
      {
        query: userMessage,
        ...(category ? { category } : {}),
        ...(typeof maxPrice === 'number' ? { maxPrice } : {}),
      },
      toolsUsed,
      sourcesMap
    );
    const catalog = JSON.parse(rawCatalog) as SearchCatalogResult;

    if (catalog.items.length > 0) {
      const top = catalog.items[0];
      await callAndLogTool(toolSource, 'get_item_details', { id: top.id }, toolsUsed, sourcesMap);
      const topList = catalog.items
        .slice(0, 3)
        .map(
          (item) =>
            `- **${item.name}** — $${item.price} (${item.turnaroundDays}-day turnaround, ${item.category}): ${item.summary}`
        )
        .join('\n');
      sections.push(`Matching catalog items:\n${topList}`);
    }
  }

  if (wantsPolicy || sections.length === 0) {
    const rawDocs = await callAndLogTool(
      toolSource,
      'search_docs',
      { query: userMessage },
      toolsUsed,
      sourcesMap
    );
    const docs = JSON.parse(rawDocs) as SearchDocsResult;
    if (docs.articles.length > 0) {
      const docLines = docs.articles
        .slice(0, 2)
        .map((doc) => `**${doc.title} (${doc.category}):** ${doc.content}`)
        .join('\n\n');
      sections.push(docLines);
    }
  }

  if (sections.length === 0) {
    // Fallback check against docs one last time for general support terms
    const fallbackArticle: DocArticle | undefined = DOC_ARTICLES.find((a) =>
      userMessage.toLowerCase().includes(a.category.toLowerCase())
    );
    if (fallbackArticle) {
      sections.push(`**${fallbackArticle.title}:** ${fallbackArticle.content}`);
    } else {
      sections.push(
        "I didn't find an exact match in our catalog or help center for that phrasing. You can ask about Templates, Automation Kits, Setup Packages, refunds, deposits, or ask me to draft a support ticket."
      );
    }
  }

  return {
    id: crypto.randomUUID(),
    role: 'assistant',
    content: sections.join('\n\n'),
    sources: Array.from(sourcesMap.values()),
    toolsUsed,
    mode: 'simulator',
  };
}

export async function sendConciergeMessage(
  priorTurns: ConciergeMessage[],
  userMessage: string
): Promise<ConciergeMessage> {
  const cleanMessage = userMessage.trim();
  const connection = answeringState(aiConnectClient.state);
  const toolSource = getActiveToolSource();

  if (connection) {
    const toolsUsed: ExecutedToolLog[] = [];
    const sourcesMap = new Map<string, SourceReference>();
    let ticketDraft: TicketDraft | undefined;

    try {
      const messages: ChatMessage[] = [
        { role: 'system', content: KESTREL_SYSTEM_PROMPT },
        ...priorTurns.map((turn) => ({
          role: turn.role,
          content: turn.content,
        })),
        { role: 'user', content: cleanMessage },
      ];

      const history = await runConversation({
        session: connection.session,
        messages,
        tools: toolSource,
        maxSteps: 6,
        onToolCall: (call: ToolCall) => {
          toolsUsed.push({ name: call.name, arguments: call.arguments });
        },
        onToolResult: (call: ToolCall, result: string) => {
          extractSourcesFromToolOutput(call.name, result, sourcesMap, (draft) => {
            ticketDraft = draft;
          });
        },
      });

      const answerMsg = finalAnswer(history);
      if (answerMsg?.content) {
        return {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: answerMsg.content,
          sources: Array.from(sourcesMap.values()),
          toolsUsed,
          ticketDraft,
          mode: 'live',
        };
      }
    } catch {
      // Fall back to simulator cleanly on live error or refusal
    }
  }

  return simulateConciergeReply(priorTurns, cleanMessage);
}
