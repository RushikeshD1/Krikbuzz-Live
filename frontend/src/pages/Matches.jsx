import React, { useContext } from "react";
import { MatchContext } from "../context/MatchContext";
import MatchCard from "../components/MatchCard";
import { ThemeContext } from "../context/ThemeContext";

const Matches = () => {
  const { theme } = useContext(ThemeContext);
  const { matches, scoreboards, loading, error } = useContext(MatchContext);

  const isDark = theme === "dark";

  const liveMatches = matches.filter((match) => match.status === "live");

  const otherMatches = matches.filter(
    (match) => match.status === "upcoming" || match.status === "completed"
  );

  if (loading) {
    return <p className="py-10 text-center">Loading matches...</p>;
  }

  if (error) {
    return <p className="py-10 text-center text-red-500">{error}</p>;
  }

  return (
    <div className={`min-h-screen py-6 transition-colors ${
      isDark ? "bg-[#111827] text-white" : "bg-[#f3f6f8] text-gray-900"
    }`}>

      <div className="px-3 sm:px-5 md:px-8 space-y-8">

        {/* Live Matches - Horizontal Scroll */}
        <section>
          <h2 className="mb-1 text-lg sm:text-xl font-bold">
            Live Matches
          </h2>

          {liveMatches.length > 0 ? (
            <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin">
              {liveMatches.map((match) => (
                <div
                  key={match._id}
                  className="w-[85%] shrink-0 snap-start sm:w-[360px] lg:w-[400px]"
                >
                  <MatchCard
                    match={match}
                    scoreboard={scoreboards[match._id]}
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className={`rounded-lg p-5 text-sm ${
              isDark ? "bg-[#1f2937] text-gray-400" : "bg-white text-gray-500"
            }`}>
              No live matches right now.
            </p>
          )}
        </section>

        {/* Upcoming and Completed Matches */}
        <section>
          <h2 className="mb-1 text-lg sm:text-xl font-bold">
            Other Matches
          </h2>

          <p className={`mb-4 text-xs sm:text-sm ${
            isDark ? "text-gray-400" : "text-gray-500"
          }`}>
            Browse upcoming fixtures and previously completed matches.
          </p>

          {otherMatches.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {otherMatches.map((match) => (
                <MatchCard
                  key={match._id}
                  match={match}
                  scoreboard={scoreboards[match._id]}
                />
              ))}
            </div>
          ) : (
            <p className={`rounded-lg p-5 text-sm ${
              isDark ? "bg-[#1f2937] text-gray-400" : "bg-white text-gray-500"
            }`}>
              No upcoming or completed matches available.
            </p>
          )}
        </section>

      </div>
    </div>
  );
};

export default Matches;
