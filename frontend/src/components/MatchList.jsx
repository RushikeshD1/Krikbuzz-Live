import React from "react";
import MatchCard from "./MatchCard";
import matches from "../data/matches";

const MatchList = ({ activeTab }) => {

   const filteredMatches = matches.filter((match) => {
    if (activeTab === "All") return true;

    if (activeTab === "Live Now") {
      return match.status === "Live";
    }

    return match.status === activeTab;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {filteredMatches.map((match) => (
        <MatchCard key={match.id} match={match} />
      ))}
    </div>
  );
};

export default MatchList;