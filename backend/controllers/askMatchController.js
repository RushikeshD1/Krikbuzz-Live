
import mongoose from "mongoose";
import Match from "../models/matchModel.js";
import Ball from "../models/ballModel.js";
import askMatchService from "../services/askMatchService.js";

export const askMatch = async (req, res) => {
  try {
    const { id } = req.params;
    const { question } = req.body;

    // Validate match ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid match ID",
      });
    }

    // Validate question
    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        message: "Please enter a question",
      });
    }

    if (question.length > 300) {
      return res.status(400).json({
        message: "Question cannot exceed 300 characters",
      });
    }

    // Get match details
    const match = await Match.findById(id)
      .populate("team1", "name shortName")
      .populate("team2", "name shortName")
      .lean();

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    // Get latest 480 legal deliveries and associated extras
    const balls = await Ball.find({ matchId: match._id })
      .sort({ seq: -1 })
      .limit(24)
      .lean();

    // Reverse to chronological order
    balls.reverse();

    // Prepare match data for Gemini
    const matchData = {
      matchName: match.name,
      team1: match.team1,
      team2: match.team2,
      venue: match.venue,
      matchType: match.matchType,
      status: match.status,
      currentInnings: match.currentInnings,
      target: match.target,
      innings1: match.innings1,
      innings2: match.innings2,
      innings3: match.innings3,
      innings4: match.innings4,
      recentBalls: balls.map((ball) => ({
        seq: ball.seq,
        innings: ball.innings,
        over: ball.over + 1,
        ball: ball.ball,
        runs: ball.runs,
        extras: ball.extras,
        totalRuns: ball.totalRuns,
        wicket: ball.wicket,
        isLegalDelivery: ball.isLegalDelivery,
      })),
    };

    // Ask Gemini using stored match data
    const answer = await askMatchService(question.trim(), matchData);

    return res.status(200).json({
      success: true,
      answer,
    });
  } catch (error) {
    console.error("Ask Match controller error:", error.message);

    return res.status(503).json({
      success: false,
      message: error.message || "Ask the Match is temporarily unavailable.",
    });
  }
};
