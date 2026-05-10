# AgencyPilot AI

> AI-Powered Social Media Automation Platform for Digital Marketing Agencies

![License](https://img.shields.io/badge/license-MIT-violet)
![Node](https://img.shields.io/badge/node-20+-green)
![React](https://img.shields.io/badge/react-19-blue)

## 🚀 Overview

AgencyPilot AI is a production-grade full-stack SaaS platform that helps digital marketing agencies automate content strategy, market research, competitor analysis, content calendars, caption generation, client pitches, and reporting — all powered by AI.

## ✨ Features

- **AI Content Strategy** — Auto-generate comprehensive strategies per client
- **Market Research** — Target audience, pain points, buying triggers, positioning
- **Competitor Analysis** — Content gaps, viral patterns, engagement opportunities
- **Content Pillars** — 5 primary pillars with sub-pillars, CTAs, funnel stages
- **Trend Discovery** — Platform-specific trends across Instagram, LinkedIn, TikTok, YouTube
- **30-Day Content Calendar** — Daily content with hooks, captions, CTAs, hashtags
- **Caption Generator** — Short, long, storytelling, and CTA-focused captions
- **Client Pitch Generator** — Investor-grade pitch docs with KPI goals
- **Deliverables Workflow** — Draft → Review → Approved → Scheduled → Published
- **Reporting Dashboard** — Engagement, growth, content performance with Recharts
- **Export System** — PDF, Markdown, HTML exports
- **JWT Authentication** — Secure signup/login with protected routes

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS 4, Framer Motion, Recharts |
| Backend | Node.js, Express 5 |
| AI | OpenRouter API (GPT-4.1-mini / Claude 3.7 Sonnet) |
| Database | PostgreSQL + Prisma ORM |
| Queue | BullMQ + Redis |
| Deploy | Docker, Railway compatible |

## 📦 Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL
- Redis
- OpenRouter API Key

### 1. Clone & Setup

```bash
git clone <repo-url>
cd agencypilot-ai
cp .env.example backend/.env
```

Edit `backend/.env` with your credentials.

### 2. Install Dependencies

```bash
# Backend
cd backend
npm install
npx prisma migrate dev --name init
cd ..

# Frontend
cd frontend
npm install
cd ..
```

### 3. Start Development

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

### 4. Docker (Alternative)

```bash
docker-compose up -d
```

Open http://localhost:5173

## 📁 Project Structure

```
agencypilot-ai/
├── backend/
│   ├── prisma/          # Database schema
│   ├── src/
│   │   ├── index.js     # Express server
│   │   ├── middleware/   # Auth, validation
│   │   ├── routes/       # API routes
│   │   └── services/     # AI workflows
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/        # All page components
│   │   ├── layouts/      # Dashboard layout
│   │   ├── hooks/        # Auth context
│   │   └── services/     # API client
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## 🔐 Environment Variables

| Variable | Description |
|----------|------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_SECRET` | Secret key for JWT tokens |
| `OPENROUTER_API_KEY` | OpenRouter API key |
| `APP_URL` | Frontend URL (CORS) |
| `PORT` | Backend port (default: 3001) |

## 🤖 AI Workflows

1. **Market Research** — Audience analysis, pain points, buying psychology
2. **Competitor Analysis** — Positioning, content gaps, viral patterns
3. **Content Pillars** — 5 pillars with sub-pillars and funnel mapping
4. **Trend Discovery** — Platform-specific trends and viral hooks
5. **Content Calendar** — 30-day plan with daily content items
6. **Caption Generator** — Multi-format captions matching brand tone
7. **Client Pitch** — Professional strategy presentation

## 📄 License

MIT
