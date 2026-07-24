# Vy — Vinyl Store on Cardano

Vy is a vinyl record store where every listing and every order is backed by a real transaction on the Cardano blockchain. When a record is added or an order is placed, the app builds, signs, and submits an actual Cardano transaction, then stores the resulting transaction hash as proof that the action happened on-chain.

Member (Solo): Alden Niño N. Cabrera

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [How the Blockchain Flow Works](#how-the-blockchain-flow-works)
- [Setup Instructions](#setup-instructions)
- [Running the App](#running-the-app)
- [API Reference](#api-reference)
- [Known Limitations](#known-limitations)

## Overview

The app has two sides:

- **Storefront** (`/`) — customers browse a grid of vinyl records (cover art, title, artist, price) and can place an order.
- **Admin** (`/admin`) — the seller adds new records, and can edit or delete existing ones.

Every record and every order is written to a Postgres database (via Supabase) **and** anchored on Cardano's Preprod test network as a transaction, so the data isn't just sitting in a database — there's an independently verifiable, timestamped record of it on a public blockchain.

## Tech Stack

**Backend**
- Node.js + Express
- Supabase (Postgres database, accessed through `@supabase/supabase-js`)
- Cardano blockchain via [Blockfrost](https://blockfrost.io) (node provider)
- [`@lucid-evolution/lucid`](https://github.com/Anastasia-Labs/lucid-evolution) (wallet, transaction building/signing)

**Frontend**
- React + Vite
- React Router (client-side routing between storefront and admin pages)

## Project Structure

```
Vy/
├── backend/
│   └── src/
│       ├── api/
│       │   ├── routes/          Express route definitions
│       │   └── controllers/     Request handling + business logic
│       ├── blockchain/
│       │   ├── wallet.js        Lucid wallet setup (loads seed phrase)
│       │   ├── blockfrost.js    Blockfrost provider setup
│       │   ├── txBuilder.js     Builds/signs/submits a metadata transaction
│       │   └── metadataLabels.js
│       ├── database/
│       │   ├── supabase.js      Supabase client
│       │   └── migrations/      SQL migration files, applied in order
│       ├── config/
│       │   └── env.js           Loads and validates environment variables
│       ├── app.js                Express app + route wiring
│       └── server.js             Entry point
└── frontend/
    └── src/
        ├── pages/                 StorefrontPage.jsx, AdminPage.jsx
        ├── components/            VinylCard, BuyModal, VinylForm, WalletBalance
        ├── api/
        │   └── client.js          Fetch wrapper for calling the backend
        └── css/                   Stylesheets, kept separate from components
```

## How the Blockchain Flow Works

This project intentionally uses **plain Cardano transactions with no smart contract and no datum** — a datum only matters when a Plutus script needs to validate spending conditions, and this app has no script logic at all. Instead, data is attached to a transaction using **transaction metadata**: a small JSON payload carried alongside a normal payment transaction.

Every write (adding a vinyl record, editing one, or placing an order) follows the same sequence:

1. Save a row in the database with `status: pending`.
2. Build a transaction that pays the store's own wallet a small amount of ADA, with the record's data (title, artist, price) attached as metadata.
3. Sign the transaction with the wallet and submit it through Blockfrost.
4. If submission succeeds, save the returned transaction hash as `blockchain_hash` and set `status: verified`.
5. If it fails (for example, a network error or a transaction conflict), set `status: failed` and store the error message — the row is never left in an ambiguous state.

Because the wallet only holds one unspent transaction output (UTXO) at a time, two transactions submitted within a very short window of each other can conflict (the second one references an input that the first one already spent, and Cardano rejects it). The app treats this as an ordinary failure — visible in the `status` and `error_message` fields — rather than crashing.

## Setup Instructions

You need three things before the backend will work: a Supabase project, a Blockfrost project, and a funded Cardano test wallet.

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In **Project Settings → Data API**, copy the **Project URL**.
3. In **Project Settings → API Keys**, copy the **`service_role`** secret key (not the public `anon` key — this backend runs server-side only).
4. In the **SQL Editor**, run each file in `backend/src/database/migrations/` in order (001, 002, 003). Enable Row Level Security when prompted — no policies are needed, since only the `service_role` key (which bypasses RLS) ever touches these tables.

### 2. Blockfrost

1. Create a free account at [blockfrost.io](https://blockfrost.io).
2. Create a project on the **Preprod** network.
3. Copy its API key.

### 3. Wallet

Generate a fresh, test-only seed phrase (never reuse a real wallet). One way to do this from the backend folder, after `npm install`:

```bash
node -e "import('@lucid-evolution/lucid').then(({ generateSeedPhrase }) => console.log(generateSeedPhrase()))"
```

Fund it with free test ADA from the [Cardano testnet faucet](https://docs.cardano.org/cardano-testnet/tools/faucet) (select the Preprod network).

### 4. Environment variables

Copy `backend/.env.example` to `backend/.env` and fill in:

```
SUPABASE_URL=              # from step 1
SUPABASE_KEY=               # service_role key from step 1
BLOCKFROST_API_KEY=          # from step 2
BLOCKFROST_NETWORK=Preprod
WALLET_SEED_PHRASE="..."     # from step 3, in quotes
NODE_ENV=development
PORT=3000
```

Copy `frontend/.env.example` to `frontend/.env`:

```
VITE_API_BASE_URL=http://localhost:3000
```

### 5. Install dependencies

```bash
npm install --prefix backend
npm install --prefix frontend
```

## Running the App

Two terminals:

```bash
npm run dev --prefix backend
```

```bash
npm run dev --prefix frontend
```

Then open `http://localhost:5173` for the storefront, or `http://localhost:5173/admin` for the admin page.

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/vinyl` | List verified vinyl records (storefront catalog) |
| `GET` | `/api/vinyl?all=true` | List all records regardless of status (admin view) |
| `POST` | `/api/vinyl` | Create a vinyl record — submits a blockchain transaction |
| `PUT` | `/api/vinyl/:hash` | Edit a record — submits a **new** blockchain transaction with the updated data |
| `DELETE` | `/api/vinyl/:hash` | Delete a record — blocked with `409` if the record has existing orders |
| `POST` | `/api/orders` | Place an order against a vinyl record's hash — submits a blockchain transaction |
| `GET` | `/api/wallet/balance` | Current test-ADA balance of the store's wallet |

## Known Limitations

- **One order per checkout.** There is no shopping cart — each order is for a single vinyl record. Multiple items would currently mean multiple separate transactions.
- **Cover images are links, not uploads.** The "Cover Image URL" field expects a link to an already-hosted image; the app does not store image files itself.
- **No customer accounts.** `customer_name` is a plain text field, not an authenticated identity.
- **Sequential transaction limit.** Because the wallet uses a single UTXO, transactions submitted in rapid succession (within roughly 20-40 seconds of each other) can fail with an "already spent" error until the previous transaction is indexed. This is a property of the underlying test wallet design, not a bug in the request handling.
