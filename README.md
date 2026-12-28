# Kestrel Studio — TensorPass AI Connect Storefront Demo

Kestrel Studio is a single-page React 19 + TypeScript + Vite storefront for a fictional digital product and agency studio selling website templates, automation kits, and turnkey setup packages. It demonstrates **TensorPass AI Connect** (`@tensorpass/aiconnect` and `@tensorpass/aiconnect-react`) with grounded catalog/policy retrieval and MCP-style tool calling.

## What This Demo Tests

1. **AI Search ("Search that answers")**: Natural-language queries in the hero bar (for example, *"Which package fits a bakery under $500?"* or *"How do refunds work?"*) call structured catalog and help-center tools and return a grounded answer with clickable source chips that jump directly to the matching product or FAQ article.
2. **AI Chat Concierge**: A collapsible floating bottom-right support assistant supporting multi-turn product comparisons, policy Q&A, item-seeded inquiries (*"Ask Concierge about this"*), and off-topic refusal boundaries.
3. **MCP-Style Tool Calling**: Four modular client-side tools implemented in `src/services/tools.ts` following the `@tensorpass/aiconnect` `ToolSource` contract:
   - `search_catalog(query, category?, maxPrice?)`
   - `search_docs(query)`
   - `get_item_details(id)`
   - `draft_ticket(name, email, topic, summary)` — renders a structured Ticket Draft Card with one-click Copy to Clipboard inside the chat.
4. **Automatic Fallback Simulator**: Whenever `VITE_TENSORPASS_SITE_KEY` is unset/placeholder or a visitor does not have the AI Wallet extension or a TensorPass web session active, `src/services/aiConnect.ts` automatically runs the same MCP-style tools through a deterministic local simulator so reviewers can test every flow immediately with zero setup.

## Running Locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000` in your browser.

To generate a real TensorPass site key for your domain:

```bash
npx @tensorpass/aiconnect site-key your-domain.vercel.app
```

Then update `.env.local`:

```env
VITE_TENSORPASS_SITE_KEY=tpk_your_generated_site_key
```

## Deploying to Vercel

1. Push this repository to GitHub and import it into Vercel.
2. Framework preset: **Vite** (`npm run build`, output directory `dist`).
3. In **Project Settings → Environment Variables**, add:
   - `VITE_TENSORPASS_SITE_KEY`: your `tpk_...` site key from `@tensorpass/aiconnect`.
   - `VITE_MCP_URL`: leave empty (all four MCP-style tools run directly via the in-app `ToolSource`).
4. Redeploy. Visitors with AI Wallet or TensorPass sign-in use their live model session; all other visitors seamlessly experience the built-in tool simulator.
