import express from "express";
import { createPrediction, getOverPredictionResult, getPredictionLeaderboard } from "../controllers/predictionController.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/:id/predictions", authMiddleware, createPrediction);
router.get("/:id/predictions/leaderboard", authMiddleware, getPredictionLeaderboard);
router.get("/:id/predictions/result", authMiddleware, getOverPredictionResult);

export default router;