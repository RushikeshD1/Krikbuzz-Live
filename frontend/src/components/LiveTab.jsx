
import React from "react";

const LiveTab = ({
  match,
  currentOver,
  currentOverBalls,
  getBallLabel,
  getScoreText,
  sectionStyle,
  isDark,
}) => {
  return (
    <div
      className={`${sectionStyle} ${isDark ? "bg-[#111827]" : "bg-white"}`}
    >
      {match.status === "completed" ? (
        <>
          <div className="flex justify-between items-center">
            <span className="font-semibold">{match.team1?.name}</span>
            <span className="font-bold">{getScoreText(1)}</span>
          </div>

          <div className="flex justify-between items-center mt-4">
            <span className="font-semibold">{match.team2?.name}</span>
            <span className="font-bold">{getScoreText(2)}</span>
          </div>

          <div
            className={`border-t mt-4 pt-3 text-sm font-semibold ${
              isDark
                ? "border-gray-700 text-emerald-400"
                : "border-gray-200 text-emerald-700"
            }`}
          >
            {match.result || "Match completed"}
          </div>
        </>
      ) : match.status === "live" ? (
        <div
          className={`${sectionStyle} ${isDark ? "bg-[#111827]" : "bg-white"}`}
        >
          <div className="text-sm font-semibold text-emerald-500 mb-4">
            LIVE MATCH
          </div>

          <div className="flex justify-between items-center">
            <span className="font-semibold">{match.team1?.name}</span>
            <span className="font-bold">{getScoreText(1)}</span>
          </div>

          <div className="flex justify-between items-center mt-4">
            <span className="font-semibold">{match.team2?.name}</span>
            <span className="font-bold">{getScoreText(2)}</span>
          </div>

          <div
            className={`p-4 rounded-lg ${
              isDark ? "bg-gray-800" : "bg-white border border-gray-200"
            }`}
          >
            <h3 className="font-bold text-sm mb-3">
              Over {currentOver + 1}
            </h3>

            <div className="flex flex-wrap gap-2">
              {currentOverBalls.map((ball) => (
                <div
                  key={ball.seq}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${
                    ball.wicket
                      ? "bg-red-600 text-white"
                      : ball.totalRuns === 4
                        ? "bg-emerald-600 text-white"
                        : ball.totalRuns === 6
                          ? "bg-purple-600 text-white"
                          : !ball.isLegalDelivery
                            ? isDark
                              ? "bg-gray-600 text-white"
                              : "bg-gray-200 text-gray-700"
                            : isDark
                              ? "bg-gray-700 text-white"
                              : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {getBallLabel(ball)}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-center text-sm">
          Match has not started yet.
        </p>
      )}
    </div>
  );
};

export default LiveTab;
