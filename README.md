# Visual Trading — MERN Backend

Node.js + Express API with MongoDB (Mongoose) for portfolio trading simulation.

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, or a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) connection string

## Setup

```bash
cd backend
npm install
cp .env.example .env   # Windows: copy .env.example .env
```

Edit `.env` and set `MONGO_URI` and `JWT_SECRET`.

## Run

```bash
npm run dev    # nodemon (hot reload)
# or
npm start
```

Server: `http://localhost:5001` (port 5000 is often blocked on Windows)  
Health check: `GET /api/v1/health`

## API Overview

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/v1/auth/register` | — | Create account ($10k starting balance) |
| POST | `/api/v1/auth/login` | — | Login, returns JWT |
| GET | `/api/v1/auth/profile` | Bearer | User + portfolio |
| GET | `/api/v1/trading/balance` | Bearer | Cash balance |
| GET | `/api/v1/trading/portfolio` | Bearer | Holdings |
| POST | `/api/v1/trading/buy` | Bearer | Buy shares |
| POST | `/api/v1/trading/sell` | Bearer | Sell shares |
| GET | `/api/v1/trading/transactions` | Bearer | Paginated history |

## Data Models

- **User** — auth, `balance`, `portfolio` (symbol → quantity/avgPrice), `totalInvested`, `totalReturns`
- **Transaction** — `BUY`/`SELL` records linked to user

Frontend (Vite) proxies `/api` → `http://localhost:5001`.
