# Budget Flow (Budget Tracker App)

Budget Flow is a client-side budget tracker built with Next.js. It helps you set a monthly budget, track expenses by category, visualize spending trends, and export monthly expenses to CSV.

## Features

- Set a monthly budget and track spent vs remaining in real time
- Add expenses with name, amount, category, date, and optional note
- Manage default and custom categories
- Search, filter, sort, edit, and delete expenses from the expense table
- View analytics with category mix and daily trend charts
- Export the selected month to a CSV file
- Toggle light and dark theme
- Persist data in browser `localStorage` with validation and corruption fallback

## Tech Stack

- Next.js 16 (App Router)
- React 19 + TypeScript
- Chart.js + `react-chartjs-2`
- Zod validation
- Vitest + Testing Library
- CSS (custom styles in `src/app/globals.css`)

## Prerequisites

- Node.js `>=20.9.0`
- npm

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Available Scripts

- `npm run dev` - start the development server
- `npm run build` - create a production build
- `npm run start` - run the production server
- `npm run lint` - run ESLint
- `npm run test` - run tests once (Vitest)
- `npm run test:watch` - run tests in watch mode

## How Data Is Stored

- App state is stored in `localStorage` under key `budget_tracker_v1`
- Stored payload is versioned and validated with Zod before hydration
- If persisted data is invalid/corrupted, it is reset safely and the app shows a notice

## Testing

The project includes unit and integration tests for:

- Reducer/state transitions
- Selectors and totals
- CSV export formatting
- Dashboard user flows (add, edit, delete, month isolation, theme persistence, export)

Run tests with:

```bash
npm run test
```

## Project Structure

- `src/app` - app entry, layout, and global styles
- `src/components/dashboard` - dashboard UI sections
- `src/context` - app context/provider
- `src/hooks` - custom hooks
- `src/lib` - reducer, selectors, validation, formatting, CSV, storage utilities
- `src/types` - shared TypeScript types
- `src/test` - test setup
