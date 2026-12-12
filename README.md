# Bahi Khata

Bahi Khata is a local-first accounting dashboard for small Indian businesses. It helps shop owners track customer dues, payments, stock levels, and a bilingual business summary in Hindi and English.

## Features

- Built-in and custom business types
- Separate dues, stock, and summary data for every business
- Customer credit and payment ledger
- Low-stock indicators and reorder thresholds
- Hindi and English daily summaries
- On-device fallback summary with no API key
- Optional Adaption API integration
- Browser local-storage persistence
- Seed data for demonstrating common shop types

## Tech Stack

- React 18
- TypeScript
- Vite
- Vitest and Testing Library
- Browser `localStorage`

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Install

```powershell
npm install
```

### Run Locally

Because the workspace path contains `&`, npm-generated command shims can fail on Windows in this environment. Use Node directly:

```powershell
node node_modules\vite\bin\vite.js --port 5173 --strictPort
```

Open `http://localhost:5173`.

### Build

```powershell
node node_modules\typescript\bin\tsc --noEmit
node node_modules\vite\bin\vite.js build
```

### Run Tests

```powershell
node node_modules\vitest\vitest.mjs run
```

## Project Structure

```text
src/
  App.tsx                 Main application layout
  components/             Sidebar, panels, modals, and UI cards
  data/                   Built-in business templates and seed data
  lib/                    Store, storage, formatting, stock, dues, and summaries
  __tests__/              Application integration tests
  lib/__tests__/          Ledger and stock logic tests
```

## Data and Storage

The app stores state under the `bahi-khata.store.v1` key in browser local storage. It does not require a database or backend.

Stored data includes:

- Active business
- Business names and types
- Customer dues and payment entries
- Stock quantities and reorder thresholds
- Summary notes and settings

Settings can be reset from the in-app Settings dialog.

## Summary Generation

Without an Adaption key, Bahi Khata generates a deterministic bilingual summary from the local ledger.

With an Adaption key configured, it sends summary facts to the configured endpoint and falls back to the on-device summary if the request fails or times out.
