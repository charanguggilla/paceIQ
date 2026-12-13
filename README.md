# PaceIQ — Cricket Performance & Fast-Bowling Tracker

PaceIQ is a full-stack cricket performance tracker built for fast bowlers. It helps players record bowling workloads, review spell-level performance, and reflect on training intensity and fatigue in one focused dashboard.

The project is designed as an internship-ready MERN application, demonstrating authenticated user workflows, protected REST APIs, MongoDB persistence, CRUD operations, and data visualisation.

## Project at a glance

- **Frontend:** React 18, Vite, Recharts, Lucide React
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT and bcryptjs password hashing
- **Repository:** [charanguggilla/paceIQ](https://github.com/charanguggilla/paceIQ)

## Core features

- Player registration and login with hashed passwords and JWT authentication.
- Private bowling-session records associated with the signed-in player.
- Create, view, edit, and delete bowling sessions.
- Workload tracking using completed overs and additional legal balls.
- Performance summaries including wickets, economy rate, and bowling average.
- Recent-session trend visualisation.
- Session intensity, fatigue rating, and notes.
- Request validation, centralised API error handling, Helmet security headers, and rate limiting on authentication routes.
- Responsive React interface.

## Screenshots

Screenshots of the actual running application will be added here after the deployed frontend and authenticated dashboard have been verified. No mock or fabricated screenshots are used.

Suggested captures:
1. `docs/screenshots/login.png` — login screen.
2. `docs/screenshots/dashboard.png` — authenticated bowling overview with sample sessions.
3. `docs/screenshots/log-session.png` — bowling-session entry form.

## Architecture

```text
React + Vite frontend
       |
       | HTTPS / JSON + JWT
       v
Express REST API
       |
       | Mongoose
       v
MongoDB Atlas
```

## Local development

### Requirements

- Node.js 20 or newer
- npm
- MongoDB Atlas account or local MongoDB
- Git

### 1. Clone the repository

```bash
git clone https://github.com/charanguggilla/paceIQ.git
cd paceIQ
```

### 2. Install dependencies

From the project root:

```bash
npm install
npm install --prefix server
npm install --prefix client
```

### 3. Configure the backend

Copy `server/.env.example` to `server/.env` and set:

- `MONGO_URI` — MongoDB connection string.
- `JWT_SECRET` — long, unique random secret.
- `PORT` — optional; defaults to `5000`.
- `CLIENT_URL` — frontend origin; defaults to `http://localhost:5173`.

Never commit `server/.env` or share its values publicly.

### 4. Start the application

From the project root:

```bash
npm run dev
```

Open the Vite URL shown in the terminal (normally [http://localhost:5173](http://localhost:5173)). The API normally runs at [http://localhost:5000](http://localhost:5000).

## API overview

Base path: `/api`

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/health` | No | API health check |
| POST | `/auth/register` | No | Create player account |
| POST | `/auth/login` | No | Sign in |
| GET | `/auth/me` | Bearer token | Current player |
| GET | `/sessions` | Bearer token | List own sessions |
| POST | `/sessions` | Bearer token | Create a session |
| GET | `/sessions/:id` | Bearer token | Get own session |
| PUT | `/sessions/:id` | Bearer token | Update own session |
| DELETE | `/sessions/:id` | Bearer token | Delete own session |
| GET | `/analytics/summary` | Bearer token | Own performance summary |

## Cricket calculation notes and current scope

The current MVP represents an over as completed six-ball overs plus 0–5 additional legal balls:

`legalBalls = oversCompleted × 6 + ballsInOver`

Economy is runs conceded per six legal balls. Bowling average is runs conceded per wicket. Bowling strike rate is legal balls per wicket.

**Current limitation:** session-level totals do not yet distinguish wides, no-balls, byes, leg-byes, penalty runs, or dismissals not credited to the bowler. Ball-by-ball scoring and official scorecard reconciliation are future improvements.

## Verification status

The repository includes a manual test checklist, but a checklist is not evidence that tests have passed. Update this section only after completing the checks against the deployed application.

- [ ] Register a new test account.
- [ ] Log in with the registered account.
- [ ] Confirm invalid credentials are rejected.
- [ ] Create a bowling session and confirm it appears after refresh.
- [ ] Confirm the new user and session records are persisted in MongoDB Atlas.
- [ ] Confirm a second account cannot read the first account's sessions.
- [ ] Edit and delete a session.
- [ ] Verify the public frontend and API health endpoint.

## Deployment

The application is intended to be deployed as two services:

- **Backend:** Node.js/Express web service.
- **Frontend:** static React/Vite site.

Production configuration requires `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and frontend build variable `VITE_API_URL`. Set secrets in the hosting provider's environment settings, not in GitHub.

## Security notes

- Passwords are hashed with bcryptjs.
- Protected session routes scope database queries to the authenticated user.
- JWT secrets and database credentials must remain outside source control.
- Production should use HTTPS and a narrowly configured MongoDB Atlas network access policy.
- This is a training and performance-recording MVP, not a medical diagnostic or injury-prediction product.

## Future improvements

- Ball-by-ball delivery capture, extras, and scorecard-accurate calculations.
- Pitch map with delivery line and length.
- Coach/team accounts and player assignment.
- CSV export and match-linked spells.
- Automated backend and frontend test suites.
