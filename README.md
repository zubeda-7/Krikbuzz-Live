# Krikbuzz Live 🏏

A real-time cricket match centre displaying live scores, ball-by-ball updates and match commentary.

## Features
- Live cricket scoreboard
- Runs, wickets, overs and run rate
- Real-time updates using Socket.IO
- Live commentary updates
- Cricket score simulation
- Server-side reconnect replay support

## Technology Stack
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express
- Real-time communication: Socket.IO

## Installation
1. Clone the repository.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:5000`.

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Health check |
| GET | /api/matches | Match details |
| GET | /api/matches/:id | Specific match |
| GET | /api/matches/:id/balls | Ball updates |
| POST | /api/matches/:id/simulate | Simulate delivery |

## Current Limitations
Authentication, database persistence, predictions, fan chat and AI-powered features are not yet fully implemented.

## Project Goal
To provide cricket fans with an interactive platform for following live match updates.

---
Developed for India AI Open 2026.