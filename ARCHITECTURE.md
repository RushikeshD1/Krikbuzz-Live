
# Krikbuzz Live — System Architecture

## 1. Overview

Krikbuzz Live uses a React frontend and Node.js/Express backend with MongoDB for persistent storage.

Native WebSocket (`ws`) provides real-time match updates and fan chat.

Google Gemini generates ball-by-ball commentary, while Groq powers Ask the Match.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| API communication | Axios |
| Backend | Node.js + Express |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT + Cookies |
| Real-time communication | Native WebSocket (`ws`) |
| Ball commentary | Google Gemini |
| Ask the Match | Groq |

## 3. System Architecture Diagram

```mermaid
flowchart TD
    A[React Frontend]
    B[Express Backend]
    C[WebSocket Server]
    D[(MongoDB)]
    E[Match Simulator]
    F[Google Gemini]
    G[Groq AI]

    A -->|HTTP Requests| B
    A <-->|WebSocket| C

    B --> D
    C --> D

    E --> D
    E -->|Ball Updates| C

    E -->|Commentary Request| F
    F -->|Generated Commentary| E
    E -->|Commentary Event| C

    B -->|Ask the Match| G
    G -->|AI Answer| B
    B --> A
```

## 4. Backend Folder Structure

```text
backend/
│
├── config/
│   ├── db.js
│   ├── gemini.js
│   └── groq.js
│
├── controllers/
│   ├── userController.js
│   ├── teamController.js
│   ├── mathController.js
│   ├── ballController.js
│   ├── predictionController.js
│   ├── chatController.js
│   └── askMatchController.js
│
├── middlewares/
│   ├── authMiddleware.js
│   └── roleMiddleware.js
│
├── models/
│   ├── userModel.js
│   ├── teamModel.js
│   ├── matchModel.js
│   ├── ballModel.js
│   ├── predictionModel.js
│   └── chatModel.js
│
├── routes/
│   ├── userRoute.js
│   ├── teamRoute.js
│   ├── matchRoute.js
│   ├── predictionRoutes.js
│   ├── chatRoute.js
│   └── askMatchRoutes.js
│
├── services/
│   ├── ballService.js
│   ├── simulationService.js
│   ├── demoMatchService.js
│   ├── demoSimulatorService.js
│   ├── matchSimulator.js
│   ├── matchSchedulerService.js
│   ├── predictionService.js
│   ├── commentaryService.js
│   └── askMatchService.js
│
├── utils/
├── websocket/
│   └── initializeWebSocket.js
│
└── index.js
```

## 5. Authentication Flow

1. User registers through signup.
2. Password is hashed before storage.
3. User logs in with email and password.
4. Backend generates a JWT.
5. JWT is stored in an HTTP-only cookie.
6. `authMiddleware` verifies the cookie.
7. `roleMiddleware` checks whether the user has the required role.

Roles:
- Fan
- Admin

Admin-only operations include match and team management.

## 6. Match and Ball Data Flow

```mermaid
sequenceDiagram
    participant Simulator
    participant BallService
    participant MongoDB
    participant WebSocket
    participant Frontend

    Simulator->>BallService: Generate ball outcome
    BallService->>MongoDB: Save ball and update score
    MongoDB-->>BallService: Saved ball with sequence
    BallService-->>Simulator: Return saved ball
    Simulator->>WebSocket: Broadcast ball
    WebSocket-->>Frontend: Live ball event
    Frontend->>Frontend: Update scoreboard
```

Each delivery receives a sequence number.

The sequence number supports:
- Ordered ball updates.
- Duplicate prevention.
- Reconnection.
- Missing delivery replay.

Overs are calculated using legal deliveries only.

## 7. WebSocket Architecture

The application uses native WebSocket through the `ws` package.

Connection:

```text
/ws?matchId=<MATCH_ID>&since=<LAST_SEQUENCE>
```

The WebSocket server maintains match-specific client rooms.

Supported event types:

- `ball`: New delivery.
- `commentary`: Updated AI commentary.
- `chat`: New fan chat message.

One WebSocket connection handles all three event types for a match.

## 8. Database Models

### User

Stores:
- User name.
- Email.
- Hashed password.
- Role.

### Team

Stores:
- `name`
- `shortName`
- `battingStrength`
- `bowlingStrength`

Team strengths influence simulator outcomes.

### Match

Stores:
- Match name.
- Team references.
- Venue.
- Match type.
- Status.
- Start time.
- Last sequence number.
- Current innings.
- Target.
- Result and winner.
- Innings 1 to 4 aggregates.

Each innings aggregate stores:

- Runs.
- Wickets.
- Legal balls.

### Ball

Stores:

- `matchId`
- `seq`
- `innings`
- `over`
- `ball`
- `runs`
- `extras`
- `totalRuns`
- `wicket`
- `commentary`
- `isLegalDelivery`

A unique compound index on `matchId` and `seq` prevents duplicate sequence numbers within a match.

### Prediction

Stores:

- `matchId`
- `userId`
- `innings`
- `over`
- `bucket`
- `points`

A unique compound index ensures one prediction per user, per over, per innings, per match.

### Chat

Stores:

- `matchId`
- `userId`
- `message`
- Timestamps.

## 9. Prediction Architecture

```mermaid
flowchart TD
    A[Fan submits prediction]
    B[Validate prediction]
    C[Save prediction]
    D[Over completes]
    E[Calculate actual runs]
    F[Determine actual bucket]
    G[Calculate prediction points]
    H[Update prediction documents]
    I[Leaderboard]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
```

Available buckets:

- `0-5`
- `6-10`
- `11+`

Scoring:

| Result | Points |
|---|---:|
| Exact bucket | 10 |
| Adjacent bucket | 3 |
| Incorrect bucket | 0 |

Predictions are locked when the over starts.

## 10. Real-Time Chat Architecture

1. User opens a live match.
2. Frontend fetches recent messages using the chat API.
3. User sends a message through the POST chat endpoint.
4. Backend validates the message.
5. Basic profanity filtering is applied.
6. Rate limiting checks the user's recent messages.
7. Message is saved in MongoDB.
8. Message is broadcast to the match's WebSocket room.
9. Connected fans receive the message.

Rate limit:

- 5 messages per user per 10 seconds.

## 11. AI Integration

### Gemini — Ball-by-Ball Commentary

The commentary service receives delivery information:

- Innings.
- Over.
- Ball.
- Runs.
- Extras.
- Total runs.
- Wicket.
- Legal delivery status.

Gemini generates one short commentary line.

Commentary generation runs asynchronously after the ball is broadcast, so AI processing does not block live score updates.

### Groq — Ask the Match

The Ask the Match service receives:

- Match information.
- Team information.
- Current innings.
- Innings totals.
- Recent deliveries.
- User question.

Model:

```text
openai/gpt-oss-20b
```

The backend currently sends up to 24 recent deliveries to reduce token usage.

The AI prompt instructs the model to answer only using the supplied match data.

If information is missing, it should say that there is not enough match data.

## 12. Match Simulator

The simulator generates ball outcomes using team batting and bowling strengths.

The simulator:

1. Loads match and team data.
2. Generates a delivery outcome.
3. Saves the ball.
4. Updates innings aggregates.
5. Broadcasts the ball through WebSocket.
6. Scores completed-over predictions.
7. Generates AI commentary asynchronously.

The demo simulator retains a rolling window of the latest 80 overs (480 legal deliveries).

## 13. Technical Decisions and Trade-offs

| Decision | Advantage | Trade-off |
|---|---|---|
| Native WebSocket | Lightweight and direct communication | Reconnection and event handling must be managed |
| MongoDB | Flexible document storage | Aggregation and consistency need attention |
| JWT with HTTP-only cookies | Protects tokens from direct JavaScript access | Requires correct CORS and credential configuration |
| Sequence-based delivery feed | Reliable ordering and replay | Sequence management must be consistent |
| Separate AI providers | Independent commentary and Ask features | Multiple API keys and quota limits |
| Async commentary | Does not block live score updates | Commentary may arrive later |
| In-memory chat rate limiting | Simple implementation | Does not share limits across multiple backend instances |
| Recent-ball AI context | Reduces token usage | Older delivery details may not be available to Ask the Match |

## 14. Security Considerations

- Passwords are hashed.
- JWT authentication is enforced on protected endpoints.
- Admin operations require server-side role authorization.
- API keys are stored in environment variables.
- Chat messages are validated before saving.
- Chat rate limiting is applied.
- AI requests use backend-provided match data.

## 15. Future Improvements

- Automated backend and frontend tests.
- Redis-based rate limiting and WebSocket scaling.
- Stronger chat moderation.
- Improved AI quota handling and retry queues.
- Production deployment with HTTPS and WSS.
- Monitoring and error logging.
