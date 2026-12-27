import { WebSocketServer, WebSocket } from "ws";
import Ball from "../models/ballModel.js";
import mongoose from "mongoose";
import Match from "../models/matchModel.js";

const API_URL = "https://krikbuzz-live-1-mc6i.onrender.com";
const WS_URL = "wss://https://krikbuzz-live-1-mc6i.onrender.com";

// Store connected clients match-wise
const matchRooms = new Map();

// Broadcast a new ball to all clients of a match
export const broadcastBall = (matchId, ball) => {
  const clients = matchRooms.get(matchId.toString());

  if (!clients) return;

  clients.forEach((client) => {
    if (client.readyState !== WebSocket.OPEN) return;

    // Queue new balls while replay is running
    if (client.isReplaying) {
        client.pendingBalls.push(ball);
        return;
    }

    if (ball.seq > client.lastSentSeq) {
        client.send(JSON.stringify({
            type: "ball",
            ...ball.toObject()
        }));

        client.lastSentSeq = ball.seq;
    }

  });
};

// Broadcast a chat message to all clients of a match
export const broadcastChat = (matchId, message) => {
  const clients = matchRooms.get(matchId.toString());

  if (!clients) return;

  clients.forEach((client) => {
    if (client.readyState !== WebSocket.OPEN) return;

    client.send(
      JSON.stringify({
        type: "chat",
        message,
      })
    );
  });
};

// Broadcast updated commentary to all clients of a match
export const broadcastCommentary = (matchId, ball) => {
  const clients = matchRooms.get(matchId.toString());

  if (!clients) return;

  clients.forEach((client) => {
    if (client.readyState !== WebSocket.OPEN) return;

    client.send(
      JSON.stringify({
        type: "commentary",
        seq: ball.seq,
        commentary: ball.commentary,
      })
    );
  });
};

const initializeWebSocket = (server) => {
    const wss = new WebSocketServer({
        server,
        path: '/ws'
    });

    wss.on("connection", async (ws, req) => {

        // Get query parameters from connection URL
        const url = new URL(req.url, "https://krikbuzz-live-1-mc6i.onrender.com");

        const matchId = url.searchParams.get("matchId");
        const since = Number(url.searchParams.get("since") ?? 0);

        console.log("Client connected");
        console.log("Match ID:", matchId);
        console.log("Last received sequence:", since);

        // Validate matchId first
        if (!matchId || !mongoose.Types.ObjectId.isValid(matchId)) {
            ws.close(1008, "Invalid match ID");
            return;
        }

        // Validate since
        if (!Number.isSafeInteger(since) || since < 0) {
            ws.close(1008, "Invalid sequence number");
            return;
        }

        // Check whether match actually exists
        try {
            const matchExists = await Match.exists({ _id: matchId });

            if (!matchExists) {
                ws.close(1008, "Match not found");
                return;
            }
        } catch (error) {
            console.error("Match validation error:", error.message);

            if (ws.readyState === WebSocket.OPEN) {
                ws.close(1011, "Internal server error");
            }

            return;
        }
        
        ws.isReplaying = true;
        ws.pendingBalls = [];
        ws.lastSentSeq = since;

        // Create a room if it doesn't exist
        if (!matchRooms.has(matchId)) {
            matchRooms.set(matchId, new Set());
        }

        // Add this client to the match room
        matchRooms.get(matchId).add(ws);

        // Remove client when disconnected
        ws.on("close", () => {
            const clients = matchRooms.get(matchId);

            if (clients) {
                clients.delete(ws);

                // Remove empty match room
                if (clients.size === 0) {
                    matchRooms.delete(matchId);
                }
            }

            console.log("Client disconnected");
        });

        try {
            // Find all balls the client has missed
            const missedBalls = await Ball.find({
                matchId,
                seq: { $gt: since }
            })
            .sort({ seq: 1 })
            .lean();

            // Send missed balls first
            for (const ball of missedBalls) {
                if (ws.readyState !== WebSocket.OPEN) return;

                ws.send(JSON.stringify({
                    type: "ball",
                    ...ball
                }));

                ws.lastSentSeq = ball.seq;
            }

            console.log(`Sent ${missedBalls.length} missed balls`);

            // Replay completed
            ws.isReplaying = false;

            // Sort queued balls by sequence number
            ws.pendingBalls.sort((a, b) => a.seq - b.seq);

            // Now send queued live balls
            for (const ball of ws.pendingBalls) {
                if (ws.readyState !== WebSocket.OPEN) break;

                if (ball.seq > ws.lastSentSeq) {
                    ws.send(JSON.stringify({
                        type: "ball",
                        ...ball.toObject()
                    }));

                    ws.lastSentSeq = ball.seq;
                }
            }

            // Clear queue
            ws.pendingBalls = [];

        } catch (error) {
            console.error("Error fetching missed balls:", error.message);

            ws.isReplaying = false;

            // Clear pending balls if replay failed
            ws.pendingBalls = [];

            if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({
                    type: "error",
                    message: "Unable to replay missed balls. Please reconnect."
                }));
            }
        }
    })

    wss.on("error", (error) => {
        console.error("WebSocket server error:", error.message);
    });

    return wss;
}

export default initializeWebSocket;
