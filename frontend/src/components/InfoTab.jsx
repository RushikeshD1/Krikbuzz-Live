import React from "react";

const InfoTab = ({ match, sectionStyle, isDark }) => {
  return (
    <div
      className={`${sectionStyle} ${isDark ? "bg-[#111827]" : "bg-white"}`}
    >
      {/* Info Heading */}
      <div className="bg-emerald-50 text-gray-600 font-bold text-sm px-3 py-3">
        INFO
      </div>

      {/* Match */}
      <div className="grid grid-cols-[35%_65%] border-b border-gray-200 px-2 py-3 text-sm">
        <span className="font-semibold">Match</span>
        <span>
          {match.team1?.shortName || match.team1?.name} vs{" "}
          {match.team2?.shortName || match.team2?.name} • {match.matchType}
        </span>
      </div>

      {/* Series */}
      <div className="grid grid-cols-[35%_65%] border-b border-gray-200 px-2 py-3 text-sm">
        <span className="font-semibold">Series</span>
        <span>{match.name}</span>
      </div>

      {/* Date */}
      <div className="grid grid-cols-[35%_65%] border-b border-gray-200 px-2 py-3 text-sm">
        <span className="font-semibold">Date</span>
        <span>
          {new Date(match.startTime).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>
      </div>

      {/* Time */}
      <div className="grid grid-cols-[35%_65%] border-b border-gray-200 px-2 py-3 text-sm">
        <span className="font-semibold">Time</span>
        <span>
          {new Date(match.startTime).toLocaleTimeString("en-IN", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
            timeZone: "Asia/Kolkata",
          })}{" "}
          IST
        </span>
      </div>

      {/* Venue */}
      <div className="grid grid-cols-[35%_65%] border-b border-gray-200 px-2 py-3 text-sm">
        <span className="font-semibold">Venue</span>
        <span>{match.venue}</span>
      </div>

      {/* Match Type */}
      <div className="grid grid-cols-[35%_65%] border-b border-gray-200 px-2 py-3 text-sm">
        <span className="font-semibold">Match Type</span>
        <span>{match.matchType}</span>
      </div>

      {/* Status */}
      <div className="grid grid-cols-[35%_65%] border-b border-gray-200 px-2 py-3 text-sm">
        <span className="font-semibold">Status</span>
        <span className="capitalize">{match.status}</span>
      </div>
    </div>
  );
};

export default InfoTab;