import Ball from "../models/ballModel.js";
import Match from "../models/matchModel.js";
import { broadcastBall, broadcastCommentary } from "../websocket/initializeWebSocket.js";
import { saveBall } from "./ballService.js";
import { scoreOverPredictions } from "./predictionService.js";
import { generateBallOutcome } from "./simulationService.js";

import generateBallCommentary from "./commentaryService.js";


const BALL_INTERVAL = 3000;
const OVER_BREAK = 20000;

let simulatorRunning = false;

const MAX_LEGAL_BALLS = 480;
const DELETE_LEGAL_BALLS = 120;

const cleanupOldDemoBalls = async (matchId) => {
  const totalLegalBalls = await Ball.countDocuments({
    matchId,
    innings: 1,
    isLegalDelivery: true
});

  if (totalLegalBalls < MAX_LEGAL_BALLS) return;

  // Find the 120th oldest legal delivery
  const oldestBalls = await Ball.find({
    matchId,
    innings: 1,
    isLegalDelivery: true
})
    .sort({ seq: 1 })
    .skip(DELETE_LEGAL_BALLS - 1)
    .limit(1)
    .select("seq")
    .lean();

  if (!oldestBalls.length) return;

  const cutoffSeq = oldestBalls[0].seq;

  // Delete the earliest deliveries, including extras before the cutoff
  await Ball.deleteMany({
    matchId,
    seq: { $lte: cutoffSeq }
  });

  console.log(`Cleaned up ${DELETE_LEGAL_BALLS} old legal deliveries`);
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

    // Generate AI commentary in the background
    // Generate AI commentary in the background
(async () => {
  try {
    const commentary = await generateBallCommentary(ball, async () => {
      const updatedBall = await Ball.findByIdAndUpdate(
        ball._id,
        {
          commentary:
            "AI commentary quota exceeded. Retrying in 30 seconds...",
        },
        { returnDocument: "after" },
      );

      if (updatedBall) {
        broadcastCommentary(match._id, updatedBall);
      }
    });

    const updatedBall = await Ball.findByIdAndUpdate(
      ball._id,
      { commentary },
      { returnDocument: "after" },
    );

    if (updatedBall) {
      broadcastCommentary(match._id, updatedBall);
    }
  } catch (error) {
    console.error("Commentary update error:", error.message);
  }
})();

    if (ball.isLegalDelivery && ball.ball === 6) {
        await scoreOverPredictions(
            match._id,
            ball.innings,
            ball.over
        );
    }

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

  const match = await Match.findById(matchId).select("innings1.legalBalls");

  const legalBalls = match?.innings1?.legalBalls || 0;

  const isOverCompleted =
    legalBalls > 0 && legalBalls % 6 === 0;

  setTimeout(
    runSimulation,
    isOverCompleted ? 10000 : BALL_INTERVAL
  );
};

  runSimulation();
};

export default startDemoSimulator;
