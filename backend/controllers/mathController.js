import mongoose from "mongoose";
import Match from "../models/matchModel.js";
import startMatchSimulator from "../services/matchSimulator.js";

// Create a new match
export const createMatch = async (req, res) => {
  try {
    const {
      name,
      team1,
      team2,
      venue,
      matchType,
      startTime,
    } = req.body;

    if (!name.trim() || !team1.trim() || !team2.trim() || !venue.trim() || !matchType || !startTime){
        return res.status(401).json({
            message: "Please provide all fields"
        })
    }

    const match = await Match.create({
      name,
      team1,
      team2,
      venue,
      matchType,
      startTime,
    });

    res.status(201).json({
      success: true,
      message: "Match created successfully",
      match,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all matches
export const getMatches = async (req, res) => {
  try {
    const matches = await Match.find()
      .populate("team1", "name shortName battingStrength bowlingStrength")
      .populate("team2", "name shortName battingStrength bowlingStrength")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: matches.length,
      matches
    });

  } catch (error) {
    console.error("Get matches error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch matches"
    });
  }
};

// Get match by ID
export const getMatchById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID"
      });
    }

    const match = await Match.findById(id)
      .populate("team1", "name shortName battingStrength bowlingStrength")
      .populate("team2", "name shortName battingStrength bowlingStrength");

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found"
      });
    }

    return res.status(200).json({
      success: true,
      match
    });

  } catch (error) {
    console.error("Get match error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch match"
    });
  }
};

// Update match
export const updateMatch = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Match.findByIdAndUpdate(
      id,
      req.body,
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Match updated successfully",
      match,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete match
export const deleteMatch = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Match.findByIdAndDelete(id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Match deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Start a match
export const startMatch = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid match ID"
      });
    }

    const match = await Match.findById(id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found"
      });
    }

    if (match.status !== "upcoming") {
      return res.status(400).json({
        success: false,
        message: `Match cannot be started because its status is ${match.status}`
      });
    }

    if (new Date() < match.startTime) {
      return res.status(400).json({
        success: false,
        message: "Match cannot be started before its scheduled time"
      });
    }

    match.status = "live";
    await match.save();

    startMatchSimulator(match._id);

    return res.status(200).json({
      success: true,
      message: "Match started successfully",
      match
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};