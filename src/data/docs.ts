export interface DocArticle {
  id: string;
  title: string;
  category: string;
  content: string;
}

export const DOC_ARTICLES: DocArticle[] = [
  {
    id: 'refund-policy',
    title: 'Refund Policy',
    category: 'Billing',
    content:
      'Digital Templates and Automation Kits include a 14-day refund window if files have not been deployed to a live production domain and you have contacted support with a specific technical defect we cannot resolve within 48 hours. Setup Packages are refundable in full before kickoff; once implementation begins, only the unstarted milestone portion is refundable.',
  },
  {
    id: 'deposit-terms',
    title: 'Deposit Terms',
    category: 'Billing',
    content:
      'Templates and Automation Kits are billed 100% upfront at checkout for immediate repository access. Setup Packages ($450–$1,450) require a 50% deposit to reserve your sprint start date, with the remaining 50% due upon staging approval prior to DNS cutover and final production handoff.',
  },
  {
    id: 'revision-rounds',
    title: 'Revision Rounds',
    category: 'Delivery',
    content:
      'Every Setup Package includes two structured revision rounds during the staging phase. A revision round consolidates copy edits, palette refinements, and layout adjustments into a single batch review within 5 business days of staging delivery. Additional out-of-scope rounds are billed at $95/hour.',
  },
  {
    id: 'delivery-timelines',
    title: 'Delivery Timelines',
    category: 'Delivery',
    content:
      'Templates deliver immediately after checkout (listed as 1 business day for optional onboarding verification). Automation Kits ship within 2 business days with environment templates and webhook test scripts. Setup Packages take 4 to 10 business days depending on scope once your brand assets and credentials are submitted.',
  },
  {
    id: 'hosting-handoff',
    title: 'Hosting Handoff',
    category: 'Technical',
    content:
      'We deploy Setup Packages directly into your own GitHub organization and Vercel, Netlify, or Cloudflare Pages account—never locked inside a Kestrel Studio proprietary account. You receive full admin ownership, environment variable documentation, and DNS verification checklists.',
  },
  {
    id: 'custom-requests',
    title: 'Custom Requests',
    category: 'Scope',
    content:
      'Need custom ERP integrations, bespoke illustration sets, or multi-region localization beyond a standard Setup Package? Open a support ticket via the Concierge with your target launch date and requirements; we scope custom add-ons within 1 business day at fixed milestone pricing.',
  },
  {
    id: 'bug-fixes',
    title: 'Bug Fixes & Warranty',
    category: 'Support',
    content:
      'All templates, automation kits, and setup packages include a 30-day functional bug warranty covering broken responsive layouts, TypeScript build failures, and documented webhook regressions. Third-party API deprecations or self-modified source code outside the delivered release are covered under optional maintenance.',
  },
  {
    id: 'licensing',
    title: 'Licensing & Usage',
    category: 'Legal',
    content:
      'Each Template or Automation Kit purchase grants a perpetual single-entity commercial license for one brand or client project. Agencies building for multiple clients can purchase additional project seats at 40% off, or upgrade during checkout. Redistribution or resale as a competing template is prohibited.',
  },
  {
    id: 'support-hours',
    title: 'Support Hours & SLA',
    category: 'Support',
    content:
      'Kestrel Studio engineers respond Monday through Friday, 9:00 AM to 6:00 PM Eastern Time. Priority launch issues for active Setup Packages receive a response within 4 business hours; standard template and billing questions are answered within 1 business day.',
  },
  {
    id: 'payment-methods',
    title: 'Payment Methods',
    category: 'Billing',
    content:
      'We accept all major credit and debit cards via Stripe, Apple Pay, Google Pay, and ACH bank transfers for Setup Packages over $500. Itemized PDF invoices with company tax IDs or VAT numbers are issued automatically after every transaction.',
  },
  {
    id: 'browser-requirements',
    title: 'Browser & Stack Requirements',
    category: 'Technical',
    content:
      'All Kestrel Studio storefronts target modern evergreen browsers (Chrome, Safari, Firefox, Edge — latest two major releases) and compile cleanly on Node.js 20+, React 19, TypeScript 5+, and Vite 6+. No legacy jQuery or IE11 shims are bundled.',
  },
  {
    id: 'maintenance',
    title: 'Ongoing Maintenance',
    category: 'Support',
    content:
      'After the 30-day launch warranty ends, teams can stay self-managed at zero recurring fee or subscribe to an optional $140/month Care Retainer covering dependency updates, uptime checks, and up to 2 hours of monthly content or automation tweaks.',
  },
];
