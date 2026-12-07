# Open Shelf

Open Shelf is a responsive reading nook inspired by **UN Sustainable Development Goal 4: Quality Education**. It makes it easy to discover a small curated library, keep a personal reading shelf, track progress, and get a recommendation based on what you are reading.

## Features

- Search the catalog and filter by reading mood/category.
- Save a title to your shelf and track books in progress or finished.
- Get a personalized “next read” recommendation based on active reading categories, favoring a shorter book when preferences are tied.
- View a simple weekly reading intention and shelf summary.
- Responsive layout, keyboard focus states, and accessible status/error feedback.
- Express + Prisma API with SQLite persistence.

## Tech stack

- React 19, TypeScript, Vite, and Lucide icons
- Node.js, Express 5, Prisma, and SQLite
- Vitest unit tests and Supertest API-flow tests

## Run locally

Requirements: Node.js 22.18+ and npm.

```bash
npm install
cp .env.example .env
npm run db:push
npm run db:seed
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api` requests to the API on port `3001`.

The starter data includes one demo reader (`demo-reader`) and a small book catalog. This is intentionally a single-reader demonstration: it does **not** implement authentication or user isolation and must not be exposed as a multi-user production service without adding them.

## Tests and production build

```bash
npm test             # service unit tests
npm run test:e2e     # API-level reading journey and error cases
npm run build        # server TypeScript + optimized frontend
```

`npm start` starts the compiled API. Before hosting, configure a persistent `DATABASE_URL`, run `npm run db:push` and `npm run db:seed`, and configure a static frontend host to serve the Vite `dist/` output with `/api` routed to the API. No production deployment is configured for this repository yet; set the actual deployment URLs here after publishing and verify that the hosted app matches the committed version.

## Screenshots

Capture the running app at desktop and mobile widths after seeding the database and add the resulting images under `docs/screenshots/` before submission. The current repository does not include fabricated deployment or screenshot claims.

## Contribution log

See [CONTRIBUTIONS.md](./CONTRIBUTIONS.md). Add each real contributor's name, work, dates, and pull request/commit references there. Do not invent collaborators or commit history.
