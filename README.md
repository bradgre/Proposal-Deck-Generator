# Security Proposal Decks

Write a short brief or start from a sample. Edit in section cards. Switch between a Cisco Dark proposal and a 16:9 slide deck (official logo, navy slides, confidential footer). Print to PDF from the browser.

Drafts stay in this browser (localStorage). Sample templates are labeled. No account and no API key.

## Use it

1. Open a sample (client proposal, project update, pitch, workshop), start from a brief, or upload a quote spreadsheet (`.csv`, `.tsv`, or `.xlsx`).
2. Edit cover fields and section cards (story, list, numbers, table, chart, quote, close). Tables take product / SKU / qty / price rows; charts plot bar or line from that table or a label/value list. A quote upload fills those tables from the spreadsheet. Keep copy short — the preview is the product.
3. Toggle **Proposal** and **Deck**, then **Preview**.
4. **Print** uses the browser print dialog (Save as PDF).

## Local

```bash
npm install
npm run dev
```

## Public site

Pushes to `main` publish the production build with GitHub Actions. The site is [https://bradgre.github.io/security-proposal-decks/](https://bradgre.github.io/security-proposal-decks/). Drafts still stay in each visitor's browser.
