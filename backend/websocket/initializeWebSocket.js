import { WebSocketServer } from "ws";

const initializeWebSocket = (server) => {
    const wss = new WebSocketServer({
        server,
        path: '/ws'
    });

    wss.on("connection", (ws) => {
        console.log("Client connected");
    })

    wss.on("error", (error) => {
        console.error("WebSocket server error:", error.message);
    });

    return wss;
}

export default initializeWebSocket;
