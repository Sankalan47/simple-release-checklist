# Release Checklist

A single-page application for managing software release checklists. Each release has a configurable set of steps that track progress from _Planned_ → _Ongoing_ → _Done_.

## Stack

- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Database**: PostgreSQL

---

## Running Locally

### Option A — Docker Compose (recommended)

```bash
# Start PostgreSQL + backend
docker-compose up -d

# Start frontend dev server
cd frontend
cp .env.example .env
npm install
npm run dev
```

App available at `http://localhost:5173`.

### Option B — Manual

**Prerequisites**: Node.js 18+, PostgreSQL database (local or hosted)

**Backend**

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set DATABASE_URL to your PostgreSQL connection string
npm run dev
```

**Frontend**

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env — set VITE_API_URL=http://localhost:3001/api
npm run dev
```

---

## API Endpoints

| Method   | Path                | Description                      |
| -------- | ------------------- | -------------------------------- |
| `GET`    | `/api/releases`     | List all releases                |
| `GET`    | `/api/releases/:id` | Get a single release             |
| `POST`   | `/api/releases`     | Create a release                 |
| `PATCH`  | `/api/releases/:id` | Update a release (steps or info) |
| `DELETE` | `/api/releases/:id` | Delete a release                 |
| `GET`    | `/api/health`       | Health check                     |

### Request / Response examples

**POST /api/releases**

```json
{
  "name": "v2.1.0",
  "dueDate": "2025-03-15T10:00:00Z",
  "additionalInfo": "See JIRA-1234"
}
```

**PATCH /api/releases/:id**

```json
{
  "stepsCompleted": [0, 1, 3],
  "additionalInfo": "Updated notes"
}
```

**Release response shape**

```json
{
  "id": 1,
  "name": "v2.1.0",
  "dueDate": "2025-03-15T10:00:00Z",
  "additionalInfo": "See JIRA-1234",
  "status": "ongoing",
  "stepsCompleted": [0, 1, 3],
  "steps": [
    { "id": 0, "label": "Write release notes", "completed": true },
    { "id": 1, "label": "Run full test suite", "completed": true },
    ...
  ],
  "createdAt": "...",
  "updatedAt": "..."
}
```

---

## Database Schema

```sql
CREATE TABLE releases (
  id               SERIAL PRIMARY KEY,
  name             VARCHAR(255)  NOT NULL,
  due_date         TIMESTAMPTZ   NOT NULL,
  additional_info  TEXT,
  steps_completed  INTEGER[]     DEFAULT '{}',
  created_at       TIMESTAMPTZ   DEFAULT NOW(),
  updated_at       TIMESTAMPTZ   DEFAULT NOW()
);
```

Steps are stored as an array of completed step indices (`steps_completed`). The step definitions are hardcoded in `backend/src/db.js` and are the same for every release:

0. Write release notes
1. Run full test suite
2. Update version number
3. Build production assets
4. Review security checklist
5. Deploy to staging
6. Perform smoke tests
7. Deploy to production
8. Monitor error logs
9. Notify stakeholders

**Status** is computed dynamically:

- `planned` — no steps completed
- `ongoing` — at least one step completed
- `done` — all steps completed

---

## Deployment

### Backend (Render / Railway / Fly.io)

1. Push to GitHub
2. Connect repo to Render, set **Build Command**: `npm install` and **Start Command**: `node src/index.js`
3. Set env vars: `DATABASE_URL`, `NODE_ENV=production`, `FRONTEND_URL`

### Frontend (Vercel / Netlify)

1. Connect repo, set root to `frontend/`
2. Build command: `npm run build`, output: `dist/`
3. Set env var: `VITE_API_URL=https://your-backend-url/api`

---

## Running Tests

```bash
cd backend
npm test
```
