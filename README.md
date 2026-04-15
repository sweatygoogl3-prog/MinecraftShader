# Casino Lounge (Virtual Credits Only)

A full-stack virtual casino simulation built with **Next.js + Tailwind**.

> This project is strictly for demo/testing entertainment with fake credits.
> No real-money gambling, no crypto, no withdrawals, no cash-out logic.

## Features

- Secure auth (register/login) with bcrypt password hashing + JWT cookie sessions
- Starting balance: **1,000** virtual credits
- Simulated wallet top-up endpoint (`+10,000`) for testing only
- Server-side game logic (anti-tampering)
- Crypto-secure randomness (`crypto.randomInt`)
- Playable games:
  - Blackjack (hit/stand/double action support)
  - Roulette (European single-zero, red/black, odd/even, number)
  - Slots (5 reels, weighted symbols, multipliers)
  - Coin flip (heads/tails)
- Game history + transaction ledger
- Leaderboard by highest virtual credits
- Neon glassmorphism UI, responsive dashboard

## Stack

- Frontend + Backend: Next.js App Router
- Styling: TailwindCSS + Framer Motion
- Auth: JWT (httpOnly cookie)
- Data store: local JSON database (`data.json`) for quick local demo

## API Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/user/me`
- `POST /api/games/play`
- `POST /api/wallet/add-credits` (simulated only)
- `GET /api/history`
- `GET /api/leaderboard`

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment:
   ```bash
   cp .env.example .env
   ```
3. Seed demo account:
   ```bash
   npm run seed
   ```
4. Run locally:
   ```bash
   npm run dev
   ```

Demo credentials after seeding:
- Email: `demo@casinolounge.local`
- Password: `demo12345`

## Responsible Design Guardrails

- Credits are non-transferable and have no real-world value.
- No integrations with payment providers.
- No withdrawal/cashout endpoints exist.
- All game outcomes are generated and validated server-side.

## Folder Structure

- `app/` - pages and API routes
- `components/` - reusable UI components
- `lib/` - auth, game logic, secure RNG, and local data access
- `prisma/seed.js` - demo seed script (kept for compatibility with expected path)
