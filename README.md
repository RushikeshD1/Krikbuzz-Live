
# Krikbuzz Live 🏏

Krikbuzz Live is a real-time, mobile-first cricket match centre where fans can follow live matches, view ball-by-ball updates, predict over scores, chat with other fans, and interact with AI-powered match features.

## Features

- User authentication with JWT and cookies.
- Fan and Admin role-based access.
- Team and match management.
- Real-time cricket score updates using native WebSocket.
- Ball-by-ball commentary powered by Google Gemini.
- Real-time fan chat.
- Chat rate limiting and basic profanity filtering.
- Over run predictions.
- Match-wise prediction leaderboard.
- Ask the Match powered by Groq.
- Automatic match scheduling and simulation.
- Light and dark themes.
- Toast notifications.

## Tech Stack

### Frontend
- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios
- Lucide React
- React Hot Toast

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Native WebSocket (ws)
- JWT Authentication
- Cookie Parser
- Google Gemini API
- Groq API

## Project Structure

```text
Krikbuzz-Live/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── websocket/
│   ├── index.js
│   └── package.json
│
├── README.md
└── ARCHITECTURE.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB
- Gemini API Key
- Groq API Key

### 1. Clone Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd Krikbuzz-Live
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder.

### Backend Environment Variables

```env
PORT=10000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
```

Never commit your actual `.env` file or API keys.

### 3. Start Backend

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

Backend runs on:

```text
http://localhost:10000
```

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend normally runs on:

```text
http://localhost:5173
```

Make sure your frontend Axios configuration and Vite proxy match your backend URL.

## API Endpoints

### Health Check

| Method | Endpoint |
|---|---|
| GET | `/api/health` |

### Authentication

| Method | Endpoint |
|---|---|
| POST | `/api/auth/signup` |
| POST | `/api/auth/login` |
| POST | `/api/auth/logout` |
| GET | `/api/auth/me` |

### Teams

| Method | Endpoint |
|---|---|
| POST | `/api/teams/create` |
| GET | `/api/teams` |
| GET | `/api/teams/:id` |
| PUT | `/api/teams/:id` |
| DELETE | `/api/teams/:id` |

### Matches

| Method | Endpoint |
|---|---|
| POST | `/api/matches/create` |
| GET | `/api/matches` |
| GET | `/api/matches/:id` |
| PUT | `/api/matches/:id` |
| DELETE | `/api/matches/:id` |
| POST | `/api/matches/:id/start` |
| GET | `/api/matches/:id/balls` |
| POST | `/api/matches/:id/balls` |
| GET | `/api/matches/:id/scoreboard` |
| POST | `/api/matches/:id/simulate` |

Ball history supports:

```text
GET /api/matches/:id/balls?since=0
```

### Predictions

| Method | Endpoint |
|---|---|
| POST | `/api/matches/:id/predictions` |
| GET | `/api/matches/:id/predictions/leaderboard` |
| GET | `/api/matches/:id/predictions/result` |

Prediction buckets:

- `0-5`
- `6-10`
- `11+`

Scoring:

- Exact prediction: 10 points
- Adjacent prediction: 3 points
- Incorrect prediction: 0 points

### Real-Time Chat

| Method | Endpoint |
|---|---|
| GET | `/api/matches/:id/chat` |
| POST | `/api/matches/:id/chat` |

Chat features:
- Match-specific chat.
- Maximum 5 messages per 10 seconds per user.
- Basic profanity filtering.
- Real-time message broadcasting using WebSocket.

### Ask the Match

| Method | Endpoint |
|---|---|
| POST | `/api/matches/:id/ask` |

Example request:

```json
{
  "question": "What is the current score?"
}
```

The AI receives match information from the backend and is instructed to answer using only the supplied data.

## WebSocket

Connection URL:

```text
ws://localhost:10000/ws?matchId=<MATCH_ID>&since=<LAST_SEQUENCE>
```

WebSocket events include:

- `ball`
- `commentary`
- `chat`

The WebSocket connection supports match-specific updates and sequence-based reconnect handling.

## Test Login Accounts

Create your own test accounts using the signup endpoint.

| Role | Email | Password |
|---|---|---|
| Fan | Your test email | Your test password |
| Admin | Your admin test email | Your admin test password |

Admin role must be assigned securely by the project owner.

Do not publish real credentials.

## Feature Status

| Feature | Status |
|---|---|
| Authentication | Completed |
| Role-based authorization | Completed |
| Team management | Completed |
| Match management | Completed |
| Live score updates | Completed |
| WebSocket integration | Completed |
| Ball-by-ball simulation | Completed |
| Prediction system | Completed |
| Prediction leaderboard | Completed |
| Real-time chat | Completed |
| Chat moderation | Basic filter completed |
| AI commentary | Integrated |
| Ask the Match | Integrated |
| Toast notifications | Integrated |
| Automated tests | Pending |

## AI Usage Log

### Google Gemini

Used for:
- Ball-by-ball cricket commentary.
- Generating short commentary using delivery information.
- Commentary is generated asynchronously so that live ball broadcasting does not wait for the AI response.

### Groq

Model: `openai/gpt-oss-20b`

Used for:
- Ask the Match.
- Answering questions about the current match.
- Using match totals and recent ball information supplied by the backend.

AI responses are grounded through prompts using stored match data. Provider quotas and rate limits may temporarily affect availability.

## Architecture

For the system architecture, database models, WebSocket flow, AI integration, and technical trade-offs, see [ARCHITECTURE.md](./ARCHITECTURE.md).
