import express from "express";
import { config } from "dotenv";
import dbConnect from "./config/db.js";
import dns from "node:dns";
import http from "node:http";
import initializeWebSocket from "./websocket/initializeWebSocket.js";
import userRoute from "./routes/userRoute.js";
import authMiddleware from "./middlewares/authMiddleware.js";
import teamRoute from "./routes/teamRoute.js";
import predictionRoutes from "./routes/predictionRoutes.js"
import cors from "cors";
import cookieParser from "cookie-parser";
import matchRoute from "./routes/matchRoute.js";
import createDemoMatch from "./services/demoMatchService.js";
import startDemoSimulator from "./services/demoSimulatorService.js";
import startMatchScheduler from "./services/matchSchedulerService.js";
import chatRoutes from "./routes/chatRoute.js";
import askMatchRoutes from "./routes/askMatchRoutes.js";

config();

dns.setServers([
    "8.8.8.8",
    "8.8.4.4"
]);

const port = process.env.PORT || 10000;

const app = express();

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());

app.use(
  cors({
    origin: "https://moonlit-chimera-890d95.netlify.app",
    credentials: true,
  })
);

app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

app.use("/api/auth", userRoute);
app.use("/api/matches", matchRoute);
app.use("/api/teams", teamRoute);
app.use("/api/matches", predictionRoutes);
app.use("/api/matches", chatRoutes);
app.use("/api/matches", askMatchRoutes);

app.get("/api/test-protected", authMiddleware, (req, res) => {
    res.json({
        message: "Access granted",
        user: req.user
    });
});

const startServer = async () => {
    try {
        await dbConnect();

        // Create or retrieve the demo match
        const demoMatch = await createDemoMatch();

        console.log("Demo Match ID:", demoMatch._id);
        startDemoSimulator(demoMatch._id);

        // Start automatic upcoming-to-live scheduler
        startMatchScheduler();

        const server = http.createServer(app);

        initializeWebSocket(server);

        server.listen(port, () => {
            console.log(`Server running on http://localhost:${port}`);
            console.log(`Demo Match ID: ${demoMatch._id}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
