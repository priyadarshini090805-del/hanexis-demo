# Hanexis – AI-Driven Social Media Lead Generation System

## Tech Stack
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, Zustand, TanStack Query
- **Backend**: NestJS, TypeORM, PostgreSQL, Redis
- **AI**: OpenAI GPT-4o-mini
- **DevOps**: Render (deployment), Docker (optional)

## Project Structure
```
hanexis/
├── backend/          # NestJS API
│   └── src/
│       ├── auth/     # Module 1: Auth & User Management
│       ├── leads/    # Module 2: Lead Management
│       └── ai/       # Module 3: AI Personalization Engine
├── frontend/         # Next.js App
│   ├── app/
│   │   ├── auth/     # Login & Register pages
│   │   ├── dashboard/
│   │   ├── leads/    # Lead dashboard UI
│   │   └── ai/       # AI message generator
│   └── src/
│       ├── store/    # Zustand state
│       ├── utils/    # API client
│       └── components/
└── render.yaml       # Render deployment config
```

## Local Development

### Prerequisites
- Node.js 18+
- PostgreSQL running locally
- OpenAI API Key

### Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL and OPENAI_API_KEY
npm install
npm run start:dev
# API runs at http://localhost:4000
# Swagger docs: http://localhost:4000/api/docs
```

### Frontend Setup
```bash
cd frontend
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:4000/api
npm install
npm run dev
# App runs at http://localhost:3000
```

## Deploy to Render

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → New → Blueprint
3. Connect your GitHub repo
4. Render reads `render.yaml` and auto-creates:
   - `hanexis-api` (backend web service)
   - `hanexis-frontend` (frontend web service)
   - `hanexis-db` (PostgreSQL database)
5. Add your `OPENAI_API_KEY` in Render environment settings
6. Set `FRONTEND_URL` in backend to your frontend's Render URL
7. Set `NEXT_PUBLIC_API_URL` in frontend to your backend's Render URL

## API Endpoints
| Module | Endpoint | Description |
|--------|----------|-------------|
| Auth | POST /api/auth/register | Register |
| Auth | POST /api/auth/login | Login |
| Auth | GET /api/auth/profile | Get profile |
| Leads | GET /api/leads | List leads (with filter/pagination) |
| Leads | POST /api/leads | Create lead |
| Leads | PUT /api/leads/:id | Update lead/status |
| Leads | DELETE /api/leads/:id | Delete lead |
| Leads | GET /api/leads/stats | Lead statistics |
| Leads | POST /api/leads/bulk-import | Bulk import |
| AI | POST /api/ai/generate | Generate message |
| AI | GET /api/ai/prompts | Prompt library |
