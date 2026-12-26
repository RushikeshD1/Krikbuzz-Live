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

    // Generate next sequence number
    const match = await Match.findOneAndUpdate(
        { _id: matchId },
        { $inc: { lastSeq: 1 } },
        { returnDocument: "after" }
    );

    if (!match) {
        throw new Error("Match not found");
    }

    // Count previous legal deliveries
    const result = await Ball.aggregate([
        {
            $match: {
                matchId: match._id,
                innings
            }
        },
        {
            $group: {
                _id: null,
                legalBalls: {
                    $sum: {
                        $cond: ["$isLegalDelivery", 1, 0]
                    }
                }
            }
        }
    ]);

    const legalBalls = result[0]?.legalBalls || 0;

    const over = Math.floor(legalBalls / 6);
    const ballNumber = (legalBalls % 6) + 1;

    // Calculate total runs
    const totalRuns = runs + extras;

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