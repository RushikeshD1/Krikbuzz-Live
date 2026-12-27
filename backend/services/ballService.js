import Ball from "../models/ballModel.js";
import Match from "../models/matchModel.js";

export const saveBall = async ({
  matchId,
  innings,
  runs,
  extras = 0,
  wicket = false,
  isLegalDelivery = true,
  commentary = ""
}) => {

  const inningsField = `innings${innings}`;

  // Calculate total runs
  const totalRuns = runs + extras;

  // Update cumulative innings statistics
  const match = await Match.findOneAndUpdate(
    { _id: matchId },
    {
      $inc: {
        lastSeq: 1,
        [`${inningsField}.runs`]: totalRuns,
        [`${inningsField}.wickets`]: wicket ? 1 : 0,
        [`${inningsField}.legalBalls`]: isLegalDelivery ? 1 : 0
      }
    },
    { returnDocument: "after" }
  );

  if (!match) {
    throw new Error("Match not found");
  }

  // Get cumulative legal deliveries
  const legalBalls = match[inningsField].legalBalls;

  // Calculate over and ball number
  const over = Math.floor((legalBalls - (isLegalDelivery ? 1 : 0)) / 6);
  const ballNumber = ((legalBalls - (isLegalDelivery ? 1 : 0)) % 6) + 1;

  // Save ball
  const ball = await Ball.create({
    matchId: match._id,
    seq: match.lastSeq,
    innings,
    over,
    ball: ballNumber,
    runs,
    extras,
    totalRuns,
    wicket,
    isLegalDelivery,
    commentary
  });

  return ball;
};