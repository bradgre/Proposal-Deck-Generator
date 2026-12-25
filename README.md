# Security Proposal Decks

Write a short brief or start from a sample. Edit in section cards. Switch between a Cisco Dark proposal and a 16:9 slide deck (official logo, navy slides, confidential footer). Download a PowerPoint or PDF, or print from the browser.

Drafts stay in this browser (localStorage). Sample templates are labeled. No account and no API key.

## Use it

1. Open a sample (client proposal, project update, pitch, workshop), start from a brief, talk it through in chat, or upload a quote spreadsheet (`.csv`, `.tsv`, or `.xlsx`).
2. Edit cover fields and section cards (story, list, numbers, table, chart, architecture, quote, close). Tables take product / SKU / qty / price rows; charts plot bar or line from that table or a label/value list. Architecture sections use Cisco-style icons in a layered diagram, capability map, or icon row. A quote upload fills those tables from the spreadsheet. Keep copy short — the preview is the product.
3. Toggle **Proposal** and **Deck**, then **Preview**.
4. **With an agent** opens a chat. Add a Grok API key once; it stays in that browser and is sent only to xAI. Describe the customer, answer the questions, and open the deck it builds.
5. **PowerPoint** and **PDF** download the Proposal or Deck you are viewing. **Print** still opens the browser print dialog.

## Local

```bash
npm install
npm run dev
```

## Public site

Pushes to `main` publish the production build with GitHub Actions. The site is [https://bradgre.github.io/Proposal-Deck-Generator/](https://bradgre.github.io/Proposal-Deck-Generator/). Drafts still stay in each visitor's browser.
