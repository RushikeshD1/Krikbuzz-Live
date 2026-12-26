import Ball from "../models/ballModel.js";
import Match from "../models/matchModel.js";
import { broadcastBall } from "../websocket/initializeWebSocket.js";
import { saveBall } from "./ballService.js";
import { generateBallOutcome } from "./simulationService.js";


const BALL_INTERVAL = 3000;

let simulatorRunning = false;

const MAX_LEGAL_BALLS = 480;

const cleanupOldDemoBalls = async (matchId) => {
    const oldestRetainedBall = await Ball.find({
        matchId,
        isLegalDelivery: true
    })
        .sort({ seq: -1 })
        .skip(MAX_LEGAL_BALLS - 1)
        .limit(1)
        .select("seq")
        .lean();

    if (!oldestRetainedBall.length) return;

    const cutoffSeq = oldestRetainedBall[0].seq;

    await Ball.deleteMany({
        matchId, // Only this match
        seq: { $lt: cutoffSeq }
    });
};

const simulateDemoBall = async (matchId) => {
  try {
    // Get match with both teams
    const match = await Match.findById(matchId)
      .populate("team1")
      .populate("team2");

    if (!match) {
      throw new Error("Demo match not found");
    }

    // Generate a random ball outcome using team strengths
    const outcome = generateBallOutcome(
      match.team1.battingStrength,
      match.team2.bowlingStrength
    );

    // Save ball in database
    const ball = await saveBall({
      matchId: match._id,
      innings: 1,
      runs: outcome.runs,
      extras: outcome.extras,
      wicket: outcome.wicket,
      isLegalDelivery: outcome.isLegalDelivery,
      commentary: ""
    });

    // Send ball to connected WebSocket clients
    broadcastBall(match._id, ball);
    await cleanupOldDemoBalls(match._id);

    console.log(
      `Demo ball | Seq: ${ball.seq} | Runs: ${ball.totalRuns}`
    );

  } catch (error) {
    console.error("Demo simulator error:", error.message);
  }
};

const startDemoSimulator = (matchId) => {
  if (simulatorRunning) {
    console.log("Demo simulator is already running");
    return;
  }

  simulatorRunning = true;

  console.log("Starting demo simulator...");

  const runSimulation = async () => {
    await simulateDemoBall(matchId);

    setTimeout(runSimulation, BALL_INTERVAL);
  };

  runSimulation();
};

export default startDemoSimulator;
