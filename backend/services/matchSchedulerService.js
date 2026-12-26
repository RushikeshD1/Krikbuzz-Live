import Match from "../models/matchModel.js";
import startMatchSimulator from "./matchSimulator.js";

const startMatchScheduler = () => {
  console.log("Match scheduler started...");

  const checkUpcomingMatches = async () => {
    try {
      const now = new Date();

      // Find matches whose scheduled time has arrived
      const eligibleMatches = await Match.find({
        status: "upcoming",
        startTime: { $lte: now },
        slug: { $ne: "demo" }
      });

      // Change status and start simulator
      for (const match of eligibleMatches) {
        const updatedMatch = await Match.findOneAndUpdate(
          {
            _id: match._id,
            status: "upcoming"
          },
          {
            $set: { status: "live" }
          },
          {
            returnDocument: "after"
          }
        );

        if (updatedMatch) {
          console.log(`Match is now LIVE: ${updatedMatch.name}`);

          startMatchSimulator(updatedMatch._id);
        }
      }

      // Also start simulators for already-live matches
      // This handles backend restarts.
      const liveMatches = await Match.find({
        status: "live",
        slug: { $ne: "demo" }
      }).select("_id");

      for (const match of liveMatches) {
        startMatchSimulator(match._id);
      }

    } catch (error) {
      console.error("Match scheduler error:", error.message);
    }
  };

  checkUpcomingMatches();

  setInterval(checkUpcomingMatches, 30000);
};

export default startMatchScheduler;