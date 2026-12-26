import mongoose from "mongoose";

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    shortName: {
      type: String,
      required: true,
      uppercase: true,
      trim: true
    },
    battingStrength: {
      type: Number,
      required: true,
      min: 1,
      max: 100
    },
    bowlingStrength: {
      type: Number,
      required: true,
      min: 1,
      max: 100
    }
  },
  { timestamps: true }
);

const Team = mongoose.model("Team", teamSchema);

export default Team;