import express from "express";
import { createPrediction, getPredictionLeaderboard } from "../controllers/predictionController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/:id/predictions", authMiddleware, createPrediction);
router.get("/:id/predictions/leaderboard", authMiddleware, getPredictionLeaderboard);

export default router;