import Match from "../models/matchModel.js";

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
    const matches = await Match.find().sort({ startTime: 1 });

    res.status(200).json({
      success: true,
      count: matches.length,
      matches,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get match by ID
export const getMatchById = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Match.findById(id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    res.status(200).json({
      success: true,
      match,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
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
        new: true,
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
