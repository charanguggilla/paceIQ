# PaceIQ – Cricket Performance & Fast Bowling Tracker

PaceIQ is a MERN-stack application for fast bowlers to record bowling sessions, monitor workload, and review performance metrics.

## Features

- Player registration and login using JWT authentication and bcrypt password hashing.
- Private, user-owned bowling session records.
- Create, list, edit and delete bowling sessions.
- Bowling metrics: legal balls, overs notation, economy rate, bowling average and strike rate.
- Dashboard summaries and recent-session history.
- Basic workload and fatigue records.
- Input validation and centralized API error handling.
- Responsive React interface.

## Technology

- MongoDB + Mongoose
- Express.js + Node.js
- React + Vite
- JWT + bcryptjs
- Recharts
- CSS

## Requirements

- Node.js 20 or newer recommended
- npm
- MongoDB Atlas account or local MongoDB
- Git

## Setup

1. Clone this repository.
2. Install dependencies:

   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

3. Create `server/.env` by copying `server/.env.example`.
4. Set a MongoDB connection string and a long random JWT secret in `server/.env`.
5. Start both applications from the project root:

   ```bash
   npm run dev
   ```

6. Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

Backend runs on `http://localhost:5000`.

## Environment variables

See `server/.env.example`. Never commit real credentials or `.env` files.

## API overview

All session endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health |
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/sessions` | List own sessions |
| POST | `/api/sessions` | Create session |
| GET | `/api/sessions/:id` | Get own session |
| PUT | `/api/sessions/:id` | Update own session |
| DELETE | `/api/sessions/:id` | Delete own session |
| GET | `/api/analytics/summary` | Own performance summary |

## Cricket calculation notes

This MVP treats `oversCompleted` as completed six-ball overs and `ballsInOver` as additional legal balls from 0 to 5. It calculates legal balls as:

`oversCompleted * 6 + ballsInOver`

Economy is runs conceded divided by legal overs. Bowling average is runs conceded divided by wickets. Bowling strike rate is legal balls divided by wickets.

**Known limitation:** This first version records runs conceded and legal-ball counts as session-level totals. It does not yet model wides, no-balls, byes, leg-byes, penalty runs, or dismissals not credited to the bowler individually. For official scorecard accuracy, add ball-by-ball delivery records and distinguish bowler-conceded runs from team extras.

## Testing checklist

- Register a new account and log in.
- Confirm unauthenticated session requests return 401.
- Create a valid bowling session.
- Confirm the session appears in the dashboard and MongoDB.
- Try invalid values (negative runs, more than five additional balls, invalid intensity).
- Edit a session and verify the updated values.
- Delete a session and verify it disappears.
- Log in as a second user and confirm the first user's sessions are not visible.
- Check the browser at desktop and mobile widths.

## Code0 development record

Document only activities actually performed with Code0. Suggested activities:

1. Ask Code0 to explain the React → Express → MongoDB request flow; independently trace the files.
2. Ask Code0 to review Mongoose validation; verify invalid requests with API tests.
3. Ask Code0 to review cricket calculations; manually verify sample figures.
4. Ask Code0 to review responsive UI and loading/error states; test in the browser.
5. Ask Code0 to help debug a reproduced issue; record the bug, fix and retest.

For each activity, record the actual prompt, Code0 output, changes accepted/rejected, independent verification and outcome. Do not claim a task was completed by Code0 unless it was.

## Security and deployment notes

- Use a strong, unique `JWT_SECRET`.
- Configure MongoDB network access narrowly for production.
- Set `CLIENT_URL` to the deployed frontend origin.
- Use HTTPS in production.
- Add rate limiting, security headers, refresh-token strategy and automated tests before production use.
- This is an internship assessment MVP, not a medical or injury-prediction product.

## Future improvements

- Ball-by-ball scoring and extras.
- Bowling pitch map with delivery location and line/length labels.
- Coach/team roles and player assignment.
- CSV export and match-linked bowling spells.
- Automated backend and frontend tests.
