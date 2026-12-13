# PaceIQ API testing quick guide

Start the server and register a user first.

## Register
POST `http://localhost:5000/api/auth/register`

```json
{
  "name": "Demo Bowler",
  "email": "demo@example.com",
  "password": "paceiq-demo-123",
  "bowlingStyle": "Right-arm fast"
}
```

Copy the returned token. In Postman, set Authorization → Bearer Token.

## Create a session
POST `http://localhost:5000/api/sessions`

```json
{
  "date": "2026-12-12",
  "sessionType": "Practice",
  "oversCompleted": 6,
  "ballsInOver": 0,
  "runsConceded": 24,
  "wickets": 2,
  "intensity": "High",
  "fatigue": 6,
  "notes": "Fast bowling practice"
}
```

## List sessions
GET `http://localhost:5000/api/sessions`

## Analytics
GET `http://localhost:5000/api/analytics/summary`

## Negative tests
Try `ballsInOver: 6`, `runsConceded: -1`, or `fatigue: 11`. Each should return HTTP 400.
