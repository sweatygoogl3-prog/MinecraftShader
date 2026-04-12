# Single-Game Crypto Casino (Virtual Coins Only)

A full-stack lottery-pair casino app with virtual coins only.

## Stack
- Frontend: React + Vite + TailwindCSS
- Backend: Node.js + Express
- Database: SQLite (better-sqlite3)
- Auth: Username/password + JWT bearer tokens

## Setup
```bash
npm run install:all
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:4000

## Game Rules
- Pick an ordered pair `(1..20, 1..20)`.
- Entry cost is `1.10` coins.
- Round draw selects one winning ordered pair.
- If winner count `K = 1` => payout 1000 coins (grand prize visual shown).
- If `K = 2` => each gets 200 coins.
- If `K = 3` => each gets 120 coins.
- If `K >= 4` => refund only (1.10).

## Notes
- New users start with 100 coins.
- Fake store adds 1000 coins instantly.
- Use **Run Round (Test)** for manual round trigger.
- Replace `client/src/assets/trading-pack.svg` with your provided booster pack image if desired.
