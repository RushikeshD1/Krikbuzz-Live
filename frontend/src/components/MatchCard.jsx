import React, { useContext, useState } from "react";
import { ThemeContext } from "../context/ThemeContext";
import { Link, useNavigate } from "react-router-dom";

const MatchCard = ({ match, scoreboard }) => {
  const [isPressed, setIsPressed] = useState(false);

  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const handleSubmit = () => {
    navigate(`/matches/${match._id}`)
  }

  const isDark = theme === "dark";

  const firstInnings = scoreboard?.[1];
  const secondInnings = scoreboard?.[2];

  return (
    
    <div
      onTouchStart={() => setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      onTouchCancel={() => setIsPressed(false)}
      className={`w-full max-w-md rounded-xl border p-3
    transform-gpu
    transition-all duration-200 ease-out
    ${
      isPressed
        ? "scale-[0.94] translate-y-1 border-blue-500 shadow-inner shadow-blue-500/40"
        : "scale-100 translate-y-0"
    }
    ${
      isDark
        ? "bg-[#1f2937] border-gray-700 text-white shadow-lg shadow-black/40"
        : "bg-white border-gray-200 text-gray-900 shadow-lg shadow-gray-400/60"
    }
    md:hover:-translate-y-1 md:hover:scale-[1.02]
    md:hover:shadow-xl`}

    onClick={handleSubmit}
    >
      {/* Tournament */}
      <div className="flex justify-between items-center mb-2">
        <div className="w-full text-xs">
          <p
            className={`font-medium ${isDark ? "text-gray-300" : "text-gray-600"}`}
          >
            {match.name}
          </p>
          {/* <p className="text-[11px] mt-1">{match.matchNumber}</p> */}
        </div>

        <span
          className={`text-[10px] font-semibold px-2 py-1 rounded-full ${
            match.status === "Live"
              ? "text-red-600 bg-red-100"
              : match.status === "Upcoming"
                ? "text-blue-600 bg-blue-100"
                : "text-green-600 bg-green-100"
          }`}
        >
          {match.status.toUpperCase()}
        </span>
      </div>

      {/* Team 1 */}
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px]">
            {match.team1.shortName}
          </div>
          <span className="text-sm font-semibold">{match.team1.name}</span>
        </div>

        <div className="text-right">
          <p className="font-bold text-sm">{firstInnings ? `${firstInnings.runs}/${firstInnings.wickets}` : "Yet to bat"}</p>
          <p className="text-[12px] text-gray-500">{firstInnings ? firstInnings.overs: ""}</p>
        </div>
      </div>

      {/* Team 2 */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-yellow-100 text-yellow-700 flex items-center justify-center font-bold text-[10px]">
            {match.team2.shortName}
          </div>
          <span className="text-sm font-semibold">{match.team2.name}</span>
        </div>

        <div className="text-right">
          <p className="font-bold text-sm">{secondInnings ? `${secondInnings.runs}/${secondInnings.wickets}` : "Yet to bat"}</p>
          <p className="text-[12px] text-gray-500">{secondInnings ? secondInnings.overs: ""}</p>
        </div>
      </div>

      {/* Match Footer */}
      <div
        className={`mt-2 pt-2 border-t ${
          isDark ? "border-gray-700" : "border-gray-200"
        }`}
      >
        <p className="text-[12px] text-blue-500">{match.result || (match.currentInnings % 2 === 1
      ? `${match.team1.name} batting`
      : `${match.team2.name} batting`)}</p>
      </div>
    </div>
  );
};

export default MatchCard;
