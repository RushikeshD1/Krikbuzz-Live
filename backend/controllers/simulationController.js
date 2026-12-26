import Match from "../models/matchModel.js";
import { saveBall } from "../services/ballService.js";
import { generateBallOutcome } from "../services/simulationService.js";
import { broadcastBall } from "../websocket/initializeWebSocket.js";


export const simulateBall = async (req, res) => {
  try {
    const { id } = req.params;

    // Find match with both teams
    const match = await Match.findById(id)
      .populate("team1")
      .populate("team2");

    if (!match) {
      return res.status(404).json({
        message: "Match not found"
      });
    }

    // Generate one delivery outcome
    const outcome = generateBallOutcome(
      match.team1.battingStrength,
      match.team2.bowlingStrength
    );

    const ball = await saveBall({
        matchId: id,
        innings: 1,
        runs: outcome.runs,
        extras: outcome.extras,
        wicket: outcome.wicket,
        isLegalDelivery: outcome.isLegalDelivery,
        commentary: ""
    });

    // Broadcast the saved ball to connected fans
    broadcastBall(id, ball);

    return res.status(201).json({
        success: true,
        message: "Ball simulated and saved successfully",
        ball
    });

  } catch (error) {
    console.error("Simulation error:", error);

    return res.status(500).json({
      message: "Failed to simulate ball"
    });
  }
};
