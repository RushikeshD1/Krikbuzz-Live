import React, { useContext } from "react";
import MatchCard from "./MatchCard";
import { MatchContext } from "../context/MatchContext";
import { ThemeContext } from "../context/ThemeContext";

const MatchList = ({ activeTab }) => {

  const {matches, scoreboards, loading, error} = useContext(MatchContext);

   const { theme } = useContext(ThemeContext);

  const isDark = theme === "dark";

  const demoMatch = matches.filter((match) => match.slug === "demo")

  const filteredMatches = matches.filter((match) => {
    if (activeTab === "All") return true;

    if (activeTab === "Live Now") {
      return match.status === "live";
    }

    if (activeTab === "Recent") {
      return match.status === "completed";
    }

    if (activeTab === "Upcoming") {
      return match.status === "upcoming";
    }
    
  });

  return (
    <div className="space-y-8">

      {/* Demo Match */}
      <div>
        <div className="mb-4 border-l-4 border-green-500 pl-3">
          <h2 className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
            Demo Match
          </h2>
          <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            Demo match with real-time cricket scores.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {demoMatch.map((match) =>
            <MatchCard key={match._id} match={match} scoreboard={scoreboards[match._id]} />
          )}
        </div>
      </div>

      {/* Normal Matches */}
      <div>
        <div className="mb-4 border-l-4 border-blue-500 pl-3">
          <h2 className={`text-lg font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
            Matches
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredMatches.filter((match) => match.slug !== "demo").map((match) => (
            <MatchCard key={match._id} match={match} scoreboard={scoreboards[match._id]} />
          ))}
        </div>
      </div>

    </div>
  );
};

export default MatchList;