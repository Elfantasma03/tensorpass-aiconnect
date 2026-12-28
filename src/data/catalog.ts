export type CatalogCategory = 'Templates' | 'Automation Kits' | 'Setup Packages';

export interface CatalogItem {
  id: string;
  name: string;
  category: CatalogCategory;
  price: number;
  turnaroundDays: number;
  features: string[];
  summary: string;
}

export const CATALOG_CATEGORIES: readonly CatalogCategory[] = [
  'Templates',
  'Automation Kits',
  'Setup Packages',
] as const;

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: 'tpl-hearth-bakery',
    name: 'Hearth & Crumb Storefront',
    category: 'Templates',
    price: 149,
    turnaroundDays: 1,
    features: [
      'Daily bake schedule & seasonal menu blocks',
      'Pickup time-slot selector for local bakery & cafe orders',
      'Allergen and nutrition specification grid',
      'Responsive TypeScript + Tailwind CSS source code',
    ],
    summary:
      'Editorial website template built specifically for artisan bakeries, patisseries, and neighborhood cafes taking pre-orders.',
  },
  {
    id: 'tpl-ledger-saas',
    name: 'Ledgerline SaaS Marketing',
    category: 'Templates',
    price: 189,
    turnaroundDays: 1,
    features: [
      'Interactive billing cadence pricing matrix',
      'Customer proof and security compliance sections',
      'Structured changelog and release notes layout',
      'Accessible keyboard-navigable navigation and modals',
    ],
    summary:
      'High-clarity B2B software marketing template engineered for fintech, developer tools, and workflow platforms.',
  },
  {
    id: 'tpl-atelier-portfolio',
    name: 'Atelier Case Study Index',
    category: 'Templates',
    price: 129,
    turnaroundDays: 1,
    features: [
      'Asymmetric project grid with filterable disciplines',
      'Long-form case study layout with metric callouts',
      'Print-ready studio rate card & inquiry view',
      'Zero-dependency static bundle ready for Vercel',
    ],
    summary:
      'Restrained portfolio template for design practices, architecture studios, and independent consultants.',
  },
  {
    id: 'kit-inbox-triage',
    name: 'Inbox & Lead Triage Kit',
    category: 'Automation Kits',
    price: 240,
    turnaroundDays: 2,
    features: [
      'Webhook router from web forms to Slack and HubSpot',
      'Automatic domain enrichment and duplicate check',
      'Drafts structured discovery reply emails for review',
      'Includes retry queue and dead-letter alert recipe',
    ],
    summary:
      'Turnkey workflow automation kit that qualifies inbound agency leads and routes them to your CRM in under 10 seconds.',
  },
  {
    id: 'kit-invoice-sync',
    name: 'Order-to-Invoice Sync Kit',
    category: 'Automation Kits',
    price: 290,
    turnaroundDays: 2,
    features: [
      'Stripe Checkout webhook listener for paid orders',
      'Auto-generates numbered PDF receipts and Xero/QuickBooks entries',
      'Tax line-item mapping for digital and local goods',
      'Idempotent event log to prevent duplicate invoices',
    ],
    summary:
      'Connects Stripe payments directly to your accounting ledger so every storefront sale reconciles automatically.',
  },
  {
    id: 'kit-booking-reminders',
    name: 'Client Booking & SMS Flow',
    category: 'Automation Kits',
    price: 195,
    turnaroundDays: 2,
    features: [
      'Cal.com & Calendly confirmation webhook templates',
      '24-hour and 2-hour SMS & email reminder sequences',
      'Pre-call intake questionnaire routing to Notion',
      'Automated reschedule and no-show follow-up branch',
    ],
    summary:
      'Cuts missed discovery calls and pickup appointments with reliable calendar triggers and concise client reminders.',
  },
  {
    id: 'pkg-local-shop-launch',
    name: 'Local Shop Launch Package',
    category: 'Setup Packages',
    price: 450,
    turnaroundDays: 4,
    features: [
      'Full installation of Hearth & Crumb or chosen storefront template',
      'Menu or catalog import for up to 35 bakery/retail SKUs',
      'Stripe Checkout, local pickup hours, and tax configuration',
      'Custom domain DNS setup, SSL, and Vercel production deploy',
    ],
    summary:
      'Done-for-you storefront launch under $500 tailored for bakeries, coffee roasters, and neighborhood shops going live fast.',
  },
  {
    id: 'pkg-revenue-ops',
    name: 'Revenue Ops Setup Package',
    category: 'Setup Packages',
    price: 890,
    turnaroundDays: 6,
    features: [
      'End-to-end CRM pipeline configuration and field schema',
      'Deployment of two Automation Kits with live webhook testing',
      'Transactional email domain verification (SPF, DKIM, DMARC)',
      '60-minute team handoff session and runbook documentation',
    ],
    summary:
      'Complete operational backbone combining CRM routing, automated invoicing, and verified email deliverability.',
  },
  {
    id: 'pkg-flagship-sprint',
    name: 'Flagship Agency Sprint',
    category: 'Setup Packages',
    price: 1450,
    turnaroundDays: 10,
    features: [
      'Custom-branded multi-page site built on your choice of template',
      'Two custom workflow automations and staging review cycle',
      'Two structured revision rounds with dedicated project lead',
      '30-day post-launch warranty and full repository handoff',
    ],
    summary:
      'Our flagship turnkey engagement pairing tailored storefront design, automation wiring, and guided launch support.',
  },
];
