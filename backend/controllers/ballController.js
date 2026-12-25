import mongoose from "mongoose";
import Ball from "../models/ballModel.js";
import Match from "../models/matchModel.js";


// Get balls after a particular sequence number
export const getBalls = async (req, res) => {
    try {
        const { id } = req.params;
        const since = Number(req.query.since ?? 0);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID"
            });
        }

        if (!Number.isSafeInteger(since) || since < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid sequence number"
            });
        }

        const matchExists = await Match.exists({ _id: id });

        if (!matchExists) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        const balls = await Ball.find({
            matchId: id,
            seq: { $gt: since }
        })
        .sort({ seq: 1 })
        .lean();

        return res.status(200).json({
            balls
        });

    } catch (error) {
        console.error("Get balls error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch balls"
        });
    }
};

// Add a new delivery
export const addBall = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            innings,
            runs,
            extras,
            wicket,
            isLegalDelivery,
            commentary
        } = req.body;

        // Validate match ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID"
            });
        }

        // Validate input
        if (
            !Number.isInteger(innings) ||
            innings < 1 ||
            innings > 4 ||
            !Number.isInteger(runs) ||
            runs < 0 ||
            !Number.isInteger(extras ?? 0) ||
            (extras ?? 0) < 0 ||
            (wicket !== undefined && typeof wicket !== "boolean") ||
            (isLegalDelivery !== undefined &&
                typeof isLegalDelivery !== "boolean")
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid ball data"
            });
        }

        // Atomically generate the next sequence number
        const match = await Match.findOneAndUpdate(
            { _id: id },
            { $inc: { lastSeq: 1 } },
            { new: true }
        );

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        // Count previous legal deliveries in this innings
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

        const totalRuns = runs + (extras ?? 0);

        // Save delivery
        const ball = await Ball.create({
            matchId: match._id,
            seq: match.lastSeq,
            innings,
            over,
            ball: ballNumber,
            runs,
            extras: extras ?? 0,
            totalRuns,
            wicket: wicket ?? false,
            isLegalDelivery: isLegalDelivery ?? true,
            commentary: commentary ?? ""
        });

        return res.status(201).json({
            success: true,
            message: "Ball recorded successfully",
            ball
        });

    } catch (error) {
        console.error("Add ball error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to record ball"
        });
    }
};

export const getScoreboard = async (req, res) => {
  try {
    const { id } = req.params;
    const innings = Number(req.query.innings || 1);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID"
      });
    }

    if (![1, 2].includes(innings)) {
      return res.status(400).json({
        success: false,
        message: "Invalid innings"
      });
    }

    const matchExists = await Match.exists({ _id: id });

    if (!matchExists) {
      return res.status(404).json({
        success: false,
        message: "Match not found"
      });
    }

    const result = await Ball.aggregate([
      {
        $match: {
          matchId: new mongoose.Types.ObjectId(id),
          innings
        }
      },
      {
        $group: {
          _id: null,
          runs: { $sum: "$totalRuns" },
          wickets: {
            $sum: {
              $cond: ["$wicket", 1, 0]
            }
          },
          legalBalls: {
            $sum: {
              $cond: ["$isLegalDelivery", 1, 0]
            }
          }
        }
      }
    ]);

    const score = result[0] || {
      runs: 0,
      wickets: 0,
      legalBalls: 0
    };

    const overs = `${Math.floor(score.legalBalls / 6)}.${score.legalBalls % 6}`;

    const runRate = score.legalBalls === 0
      ? 0
      : Number((score.runs / (score.legalBalls / 6)).toFixed(2));

    return res.status(200).json({
      innings,
      runs: score.runs,
      wickets: score.wickets,
      overs,
      legalBalls: score.legalBalls,
      runRate
    });

  } catch (error) {
    console.error("Get scoreboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch scoreboard"
    });
  }
};