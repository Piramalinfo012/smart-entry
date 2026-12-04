# Smart Entry App

React (Vite) front end for the n8n "Smart Entry" agent. Entries are typed, previewed, confirmed and saved to Google Sheets through n8n webhooks.

## Setup
1. `cp .env.example .env.local` and set `VITE_API_BASE` to the n8n webhook base URL.
2. `npm install`
3. `npm run dev` for local development, `npm run build` for production.

## n8n endpoints expected
- `POST {VITE_API_BASE}/smart-entry/extract` with `{ instruction }` returns `{ entry: { sheet_hint, document_type, fields, possible_duplicate } }`
- `POST {VITE_API_BASE}/smart-entry/save` with `{ entry }` returns `{ message }`
- `GET {VITE_API_BASE}/smart-entry/data` returns `{ sales, payments, customers, log }` (arrays of row objects)

## Deploy on Vercel
Import the GitHub repo in Vercel, add the `VITE_API_BASE` environment variable, and deploy. `vercel.json` handles routing.
