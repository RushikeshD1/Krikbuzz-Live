import mongoose from "mongoose";
import Team from "../models/teamModel.js";

// Create a new team
export const createTeam = async (req, res) => {
  try {
    const { name, shortName, battingStrength, bowlingStrength } = req.body;

    if(!name || !shortName || !battingStrength || !bowlingStrength){
        return res.status(401).json({
        success: false,
        message: "Please provide all fields"
      });
    }

    // Check if team already exists
    const existingTeam = await Team.findOne({
      name: name.trim()
    });

    if (existingTeam) {
      return res.status(409).json({
        success: false,
        message: "Team already exists"
      });
    }

    const team = await Team.create({
      name,
      shortName,
      battingStrength,
      bowlingStrength
    });

    return res.status(201).json({
      success: true,
      message: "Team created successfully",
      team
    });

  } catch (error) {
    console.error("Create team error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create team"
    });
  }
};

// Get all teams
export const getTeams = async (req, res) => {
  try {
    const teams = await Team.find().sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: teams.length,
      teams
    });

  } catch (error) {
    console.error("Get teams error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch teams"
    });
  }
};

// Get a single team by ID
export const getTeamById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid team ID"
      });
    }

    const team = await Team.findById(id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found"
      });
    }

    return res.status(200).json({
      success: true,
      team
    });

  } catch (error) {
    console.error("Get team error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch team"
    });
  }
};

// Update team
export const updateTeam = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid team ID"
      });
    }

    const allowedFields = [
      "name",
      "shortName",
      "battingStrength",
      "bowlingStrength"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const team = await Team.findByIdAndUpdate(
      id,
      updates,
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Team updated successfully",
      team
    });

  } catch (error) {
    console.error("Update team error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update team"
    });
  }
};

// Delete team
export const deleteTeam = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid team ID"
      });
    }

    const team = await Team.findByIdAndDelete(id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Team deleted successfully"
    });

  } catch (error) {
    console.error("Delete team error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete team"
    });
  }
};
