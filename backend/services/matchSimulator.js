import Ball from "../models/ballModel.js";
import Match from "../models/matchModel.js";
import {
  broadcastBall,
  broadcastCommentary,
} from "../websocket/initializeWebSocket.js";
import { saveBall } from "./ballService.js";
import { scoreOverPredictions } from "./predictionService.js";
import { generateBallOutcome } from "./simulationService.js";

import generateBallCommentary from "./commentaryService.js";

const runningMatches = new Set();

const MAX_TEST_MATCH_OVERS = 450;

// Get maximum overs based on match format
const getMaxOvers = (matchType) => {
  if (matchType === "T20") return 20;
  if (matchType === "ODI") return 50;

  return null; // Test matches have no fixed over limit
};

// Get score details for a particular innings
const getInningsScore = async (matchId, innings) => {
  const result = await Ball.aggregate([
    {
      $match: {
        matchId,
        innings,
      },
    },
    {
      $group: {
        _id: null,
        runs: { $sum: "$totalRuns" },
        wickets: {
          $sum: { $cond: ["$wicket", 1, 0] },
        },
        legalBalls: {
          $sum: { $cond: ["$isLegalDelivery", 1, 0] },
        },
      },
    },
  ]);

  return (
    result[0] || {
      runs: 0,
      wickets: 0,
      legalBalls: 0,
    }
  );
};

// Count all legal deliveries across every innings
const getTotalMatchLegalBalls = async (matchId) => {
  const result = await Ball.aggregate([
    {
      $match: { matchId },
    },
    {
      $group: {
        _id: null,
        legalBalls: {
          $sum: {
            $cond: ["$isLegalDelivery", 1, 0],
          },
        },
      },
    },
  ]);

  return result[0]?.legalBalls || 0;
};

// Determine which team is batting and bowling
const getInningsTeams = (match) => {
  if (match.currentInnings % 2 === 1) {
    return {
      battingTeam: match.team1,
      bowlingTeam: match.team2,
    };
  }

  return {
    battingTeam: match.team2,
    bowlingTeam: match.team1,
  };
};

const handleInningsProgress = async (match, battingTeam) => {
  const innings = match.currentInnings;

  const score = await getInningsScore(match._id, innings);
  const maxOvers = getMaxOvers(match.matchType);

  // End Test match after the simulated five-day limit
  if (match.matchType === "TEST") {
    const totalLegalBalls = await getTotalMatchLegalBalls(match._id);

    if (totalLegalBalls >= MAX_TEST_MATCH_OVERS * 6) {
      match.status = "completed";
      match.result = "Test match drawn";
      match.winner = null;
      match.isInningsBreak = false;

      await match.save();

      console.log("Test match drawn due to five-day limit");
      return;
    }
  }

  const inningsFinished =
    score.wickets >= 10 ||
    (maxOvers !== null && score.legalBalls >= maxOvers * 6);

  // Check whether the chasing team has reached its target
  if (match.target !== null && innings >= 2 && score.runs >= match.target) {
    match.status = "completed";
    match.winner = battingTeam._id;
    match.result = `${battingTeam.name} won the match`;
    match.isInningsBreak = false;

    await match.save();
    console.log(match.result);
    return;
  }

  if (!inningsFinished) return;

  // T20 and ODI: first innings completed
  if (match.matchType !== "TEST" && innings === 1) {
    match.currentInnings = 2;
    match.target = score.runs + 1;
    match.isInningsBreak = false;

    await match.save();

    console.log(`Innings 2 started. Target: ${match.target}`);
    return;
  }

  // T20 and ODI: second innings completed
  if (match.matchType !== "TEST" && innings === 2) {
    const firstInnings = await getInningsScore(match._id, 1);
    const secondInnings = await getInningsScore(match._id, 2);

    if (firstInnings.runs === secondInnings.runs) {
      match.result = "Match tied";
    } else {
      const winner =
        secondInnings.runs > firstInnings.runs ? match.team2 : match.team1;

      match.winner = winner._id;
      match.result = `${winner.name} won the match`;
    }

    match.status = "completed";
    match.isInningsBreak = false;

    await match.save();
    console.log(match.result);
    return;
  }

  // Test: innings 1 -> 2 -> 3
  if (match.matchType === "TEST" && innings < 3) {
    match.currentInnings += 1;
    match.isInningsBreak = false;

    await match.save();

    console.log(`Test innings ${match.currentInnings} started`);
    return;
  }

  // Test: calculate target after innings 3
  if (match.matchType === "TEST" && innings === 3) {
    const first = await getInningsScore(match._id, 1);
    const second = await getInningsScore(match._id, 2);

    const team1Total = first.runs + score.runs;

    if (team1Total < second.runs) {
      match.status = "completed";
      match.winner = match.team2._id;
      match.result = `${match.team2.name} won by an innings and ${second.runs - team1Total} runs`;
      match.isInningsBreak = false;

      await match.save();
      return;
    }

    match.target = team1Total - second.runs + 1;
    match.currentInnings = 4;
    match.isInningsBreak = false;

    await match.save();

    console.log(`Test innings 4 started. Target: ${match.target}`);
    return;
  }

  // Test: fourth innings completed without reaching target
  // Test: fourth innings completed without reaching target
  if (match.matchType === "TEST" && innings === 4) {
    const first = await getInningsScore(match._id, 1);
    const second = await getInningsScore(match._id, 2);
    const third = await getInningsScore(match._id, 3);
    const fourth = await getInningsScore(match._id, 4);

    const team1Total = first.runs + third.runs;
    const team2Total = second.runs + fourth.runs;

    match.status = "completed";
    match.isInningsBreak = false;

    if (team1Total === team2Total) {
      match.result = "Test match tied";
      match.winner = null;
    } else if (team1Total > team2Total) {
      const winner = match.team1;

      match.winner = winner._id;
      match.result = `${winner.name} won by ${team1Total - team2Total} runs`;
    } else {
      const winner = match.team2;

      match.winner = winner._id;
      match.result = `${winner.name} won by ${fourth.runs - (match.target - 1)} wickets`;
    }

    await match.save();

    console.log(match.result);
    return;
  }
};

const BALL_INTERVAL = 3000;

const simulateMatchBall = async (matchId) => {
  try {
    const match = await Match.findById(matchId)
      .populate("team1")
      .populate("team2");

    if (!match || match.status !== "live") {
      return;
    }

    // Get batting and bowling teams for current innings
    const { battingTeam, bowlingTeam } = getInningsTeams(match);

    // Generate ball outcome using team strengths
    const outcome = generateBallOutcome(
      battingTeam.battingStrength,
      bowlingTeam.bowlingStrength,
    );

    // Save ball in database
    const ball = await saveBall({
      matchId: match._id,
      innings: match.currentInnings,
      runs: outcome.runs,
      extras: outcome.extras,
      wicket: outcome.wicket,
      isLegalDelivery: outcome.isLegalDelivery,
      commentary: "",
    });

    // Broadcast ball to connected users
    broadcastBall(match._id, ball);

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
      await scoreOverPredictions(match._id, ball.innings, ball.over);
    }

    // Check whether this innings has finished
    await handleInningsProgress(match, battingTeam);

    console.log(
      `Match: ${match.name} | Innings: ${ball.innings} | Seq: ${ball.seq} | Runs: ${ball.totalRuns}`,
    );
  } catch (error) {
    console.error("Match simulator error:", error.message);
  }
};

const startMatchSimulator = (matchId) => {
  const id = matchId.toString();

  if (runningMatches.has(id)) {
    console.log("Match simulator already running:", id);
    return;
  }

  runningMatches.add(id);

  console.log(`Starting normal match simulator: ${id}`);

  const runSimulation = async () => {
    try {
      const match = await Match.findById(id);

      if (!match || match.status !== "live") {
        runningMatches.delete(id);
        console.log("Match simulator stopped:", id);
        return;
      }

      await simulateMatchBall(id);

      setTimeout(runSimulation, BALL_INTERVAL);
    } catch (error) {
      runningMatches.delete(id);
      console.error("Simulator loop error:", error.message);
    }
  };

  runSimulation();
};

export default startMatchSimulator;
