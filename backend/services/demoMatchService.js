
import Match from "../models/matchModel.js";
import Team from "../models/teamModel.js";

const createDemoMatch = async () => {
    try {
        // Find existing India team
        const india = await Team.findOne({ shortName: "IND" });

        if (!india) {
            throw new Error("India team not found. Create it first.");
        }

        // Find existing Australia team
        const australia = await Team.findOne({ shortName: "AUS" });

        if (!australia) {
            throw new Error("Australia team not found. Create it first.");
        }

        // Find existing demo match
        let demoMatch = await Match.findOne({ slug: "demo" });

        // Create demo match if it doesn't exist
        if (!demoMatch) {
            demoMatch = await Match.create({
                name: "Demo Match",
                slug: "demo",
                team1: india._id,
                team2: australia._id,
                venue: "Demo Cricket Stadium",
                matchType: "T20",
                status: "live",
                startTime: new Date()
            });
        }

        console.log("Demo match initialized successfully");

        // IMPORTANT: Return the match document
        return demoMatch;

    } catch (error) {
        console.error("Demo match initialization failed:", error.message);
        throw error;
    }
};

export default createDemoMatch;