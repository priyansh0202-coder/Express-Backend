# DealFlow — Deal Management & Investor Matching Backend

A production-grade Express.js backend system that manages investment deals, intelligently matches investors with relevant deals using a weighted scoring algorithm, tracks investor behavior, and provides comprehensive analytics.

## 🏗️ Architecture

```
Clean Layered Architecture
┌─────────────────────────────────────────────────┐
│  Routes → Controllers → Services → Prisma/DB   │
│                                                 │
│  • Controllers: Thin (parse req, call service,  │
│    format response) — NO business logic          │
│  • Services: All business logic, validation,     │
│    data orchestration                            │
│  • Middlewares: Auth, RBAC, validation,          │
│    rate limiting, error handling                  │
│  • Utils: Shared utilities (pagination, errors)  │
└─────────────────────────────────────────────────┘
```

### Project Structure

```
src/
├── config/                    # Configuration layer
│   ├── env.js                 # Environment variable management
│   ├── prisma.js              # Prisma client singleton
│   └── cache.js               # In-memory cache (node-cache)
│
├── middlewares/                # Express middlewares
│   ├── auth.middleware.js      # JWT token verification
│   ├── role.middleware.js      # Role-based access control
│   ├── validate.middleware.js  # Joi schema validation
│   ├── rateLimiter.middleware.js
│   └── errorHandler.middleware.js
│
├── modules/                   # Feature modules
│   ├── auth/                  # Authentication & registration
│   ├── deal/                  # Deal CRUD, filtering, matching
│   ├── investor/              # Investor profile & preferences
│   ├── investment/            # Interest & investment engine
│   └── analytics/             # Analytics & reporting
│
├── utils/                     # Shared utilities
│   ├── ApiError.js            # Custom error class
│   ├── ApiResponse.js         # Standardized response format
│   ├── asyncHandler.js        # Async error wrapper
│   ├── matchingEngine.js      # Smart matching algorithm
│   └── pagination.js          # Cursor-based pagination
│
├── app.js                     # Express app bootstrap
└── server.js                  # Entry point
```

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| Runtime | Node.js + Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT (access + refresh tokens) |
| Validation | Joi |
| Caching | node-cache (in-memory) |
| Security | helmet, cors, express-rate-limit, bcryptjs |

## 📊 Database Schema

```
┌──────────┐     ┌──────────────┐     ┌─────────────┐
│  User    │     │    Deal      │     │  Investment  │
├──────────┤     ├──────────────┤     ├─────────────┤
│ id       │────→│ createdById  │←────│ dealId      │
│ name     │     │ companyName  │     │ investorId  │──→ User
│ email    │     │ industry     │     │ amount      │
│ password │     │ expectedROI  │     │ status      │
│ role     │     │ riskLevel    │     └─────────────┘
│ refresh  │     │ targetAmount │
│ Token    │     │ currentRaised│     ┌─────────────┐
└──────────┘     │ closingDate  │     │  Interest   │
      │          │ status       │     ├─────────────┤
      │          │ tags[]       │←────│ dealId      │
      │          │ isDeleted    │     │ investorId  │──→ User
      │          └──────────────┘     │ amount      │
      │                               └─────────────┘
      │
      └────→ ┌─────────────────────┐
             │ InvestorPreference  │
             ├─────────────────────┤
             │ investorId (unique) │
             │ riskAppetite        │
             │ preferredIndustries │
             │ minBudget           │
             │ maxBudget           │
             └─────────────────────┘
```

### Key Design Decisions

- **Soft Delete**: Deals use `isDeleted` flag instead of physical deletion
- **Denormalized Counters**: `interestCount` on Deal for fast popularity scoring
- **Compound Indexes**: `(industry, riskLevel, status)` for efficient multi-filter queries
- **Enum Types**: PostgreSQL enums for `Role`, `DealStatus`, `RiskLevel`, `InvestmentStatus`

## 🧠 Smart Deal Matching Algorithm

`GET /api/deals/recommended`

The algorithm scores each deal against the investor's profile using 5 weighted factors:

| Factor | Weight | Max Score | Logic |
|--------|--------|-----------|-------|
| **Risk Match** | 30% | 30 | Exact match = 30, 1 level off = 15, 2 off = 0 |
| **Industry Match** | 25% | 25 | Direct match = 25, tag overlap = 12.5, none = 0 |
| **Budget Compatibility** | 20% | 20 | Full overlap = 20, partial = 10, none = 0 |
| **ROI Attractiveness** | 15% | 15 | Normalized: `(dealROI / maxROI) × 15` |
| **Popularity** | 10% | 10 | Normalized: `(interestCount / maxCount) × 10` |

**Total Max Score: 100**

Each response includes a `scoreBreakdown` showing individual factor scores for transparency.

## 🔒 Concurrency Handling

Investment operations use **PostgreSQL transactions with Serializable isolation level** and **SELECT FOR UPDATE** row-level locking:

```
1. BEGIN TRANSACTION (Serializable)
2. SELECT deal FOR UPDATE (locks row)
3. Validate: amount ≤ remaining capacity
4. UPDATE deal.currentRaisedAmount
5. Auto-update deal status (OPEN → PARTIALLY_FILLED → CLOSED)
6. INSERT investment record
7. COMMIT
```

This prevents over-investment even under concurrent requests.

## 📈 Optimizations

- **Cursor-based Pagination**: Uses `id`-based cursors instead of offset for consistent performance
- **Selective Field Fetching**: List endpoints use Prisma `select` to avoid fetching unnecessary columns
- **In-Memory Caching**: Deal listings (2 min), recommendations (5 min), analytics (10 min)
- **Cache Invalidation**: Prefix-based flush on write operations
- **Database Indexing**: Compound indexes on frequently queried columns
- **Efficient Aggregations**: Raw SQL for complex analytics (GROUP BY, SUM, COUNT)
- **Auto Status Updates**: Background scheduler updates deal statuses every 5 minutes

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- PostgreSQL ≥ 14
- npm

### Installation

```bash
# 1. Clone the repository
git clone <repo-url>
cd "Express Backend"

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# 4. Generate Prisma client
npx prisma generate

# 5. Run database migrations
npx prisma migrate dev --name init

# 6. Seed the database
npm run seed

# 7. Start the server
npm run dev
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with nodemon |
| `npm start` | Start production server |
| `npm run seed` | Run seed data script |
| `npx prisma studio` | Open Prisma Studio (DB GUI) |
| `npx prisma migrate dev` | Run migrations |

## 📮 API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register with role |
| POST | `/api/auth/login` | Public | Login, get tokens |
| POST | `/api/auth/refresh-token` | Public | Refresh access token |
| POST | `/api/auth/logout` | Auth | Invalidate refresh token |

### Deals
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/deals` | Corporate | Create deal |
| GET | `/api/deals` | Auth | List (filter, sort, paginate) |
| GET | `/api/deals/recommended` | Investor | Smart recommendations |
| GET | `/api/deals/:id` | Auth | Get deal details |
| PUT | `/api/deals/:id` | Corporate (owner) | Update deal |
| DELETE | `/api/deals/:id` | Corporate (owner) | Soft delete |

### Investor
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/investor/preferences` | Investor | Set/update preferences |
| GET | `/api/investor/preferences` | Investor | Get preferences |
| GET | `/api/investor/investments` | Investor | Investment history |

### Investments
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/deals/:id/interest` | Investor | Express interest |
| POST | `/api/deals/:id/invest` | Investor | Invest (concurrent-safe) |
| GET | `/api/deals/:id/investors` | Corporate | List deal investors |

### Analytics
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/analytics/deals/:id` | Corporate | Deal analytics |
| GET | `/api/analytics/overview` | Corp/Admin | Platform overview |
| GET | `/api/analytics/trends` | Corp/Admin | Time-based trends |

## 🔐 Security

- **JWT Authentication** with access + refresh token rotation
- **Role-Based Access Control** (INVESTOR, CORPORATE, ADMIN)
- **Input Validation** using Joi schemas on all endpoints
- **SQL Injection Protection** via Prisma's parameterized queries
- **Rate Limiting** — 100 req/min general, 20 req/15min for auth
- **Security Headers** via Helmet
- **Password Hashing** using bcrypt (10 salt rounds)
- **CORS** configured for allowed origins

## 📬 Postman Collection

Import `postman/DealFlow.postman_collection.json` into Postman.

The collection includes:
- Auto-extraction of tokens into variables
- Pre-configured headers
- Example payloads for all endpoints
- Organized by module

### Testing Flow

1. Run **Login - Corporate** → auto-saves corporate token
2. Run **Login - Investor** → auto-saves investor token
3. Create deals, set preferences, then test recommendations
4. Test investments and analytics

## 📧 Seed Data Credentials

All passwords: `password123`

| Role | Email |
|------|-------|
| Admin | admin@dealflow.com |
| Corporate | corporate1@dealflow.com |
| Corporate | corporate2@dealflow.com |
| Investor | investor1@dealflow.com |
| Investor | investor2@dealflow.com |
| Investor | investor3@dealflow.com |
