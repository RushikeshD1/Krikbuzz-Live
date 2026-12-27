
import React from "react";

const OversTab = ({
  overs,
  match,
  selectedInnings,
  setSelectedInnings,
  getBallLabel,
  sectionStyle,
  mutedText,
  isDark,
}) => {
  return (
    <div className={`${sectionStyle} ${isDark ? "bg-[#111827]" : "bg-white"}`}>
      {/* Innings Selector */}
      <div className="flex gap-2 px-4 py-4">
        {[1, 2].map((innings) => {
          const team = innings === 1 ? match.team1 : match.team2;

          return (
            <button
              key={innings}
              onClick={() => setSelectedInnings(innings)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                selectedInnings === innings
                  ? "bg-emerald-700 text-white"
                  : isDark
                    ? "bg-gray-700 text-gray-300"
                    : "bg-gray-200 text-gray-700"
              }`}
            >
              {team?.shortName || team?.name} (
              {innings === 1 ? "1st" : "2nd"} Inn)
            </button>
          );
        })}
      </div>

      {/* Over by Over Table */}
      <div className="w-full">
        <div
          className={`grid grid-cols-[65px_1fr_55px] sm:grid-cols-[75px_1fr_70px] text-xs px-3 py-3 border-y ${
            isDark
              ? "bg-[#1f2937] text-gray-400 border-gray-700"
              : "bg-emerald-50 text-gray-600 border-emerald-100"
          }`}
        >
          <span>Overs</span>
          <span>Balls</span>
          <span className="text-center">Runs</span>
        </div>

        {overs.map((overGroup) => (
          <div
            key={overGroup.over}
            className={`grid grid-cols-[65px_1fr_55px] sm:grid-cols-[75px_1fr_70px] min-h-[85px] border-b ${
              isDark ? "border-gray-700" : "border-gray-200"
            }`}
          >
            <div className="px-3 py-4">
              <p className="text-sm font-medium">
                Ov {overGroup.over + 1}
              </p>

              <p className={`text-xs mt-2 ${mutedText}`}>
                {overGroup.over}.
                {overGroup.balls.filter((b) => b.isLegalDelivery).length}
              </p>
            </div>

            <div
              className={`px-3 py-4 border-l border-dashed ${
                isDark ? "border-gray-700" : "border-gray-200"
              }`}
            >
              <div className="flex flex-wrap gap-2">
                {overGroup.balls.map((ball) => (
                  <span
                    key={ball.seq}
                    className={`min-w-6 h-6 px-1 rounded flex items-center justify-center text-xs font-bold ${
                      ball.wicket
                        ? "bg-rose-600 text-white"
                        : ball.totalRuns === 6
                          ? "bg-purple-600 text-white"
                          : ball.totalRuns === 4
                            ? "bg-emerald-600 text-white"
                            : !ball.isLegalDelivery
                              ? isDark
                                ? "bg-gray-600 text-gray-200"
                                : "bg-gray-200 text-gray-700"
                              : isDark
                                ? "bg-gray-700 text-gray-200"
                                : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {getBallLabel(ball)}
                  </span>
                ))}
              </div>
            </div>

            <div
              className={`flex items-center justify-center border-l border-dashed ${
                isDark ? "border-gray-700" : "border-gray-200"
              }`}
            >
              <span className="text-sm font-bold">
                {overGroup.totalRuns}
              </span>
            </div>
          </div>
        ))}

        {overs.length === 0 && (
          <div className={`text-center py-12 text-sm ${mutedText}`}>
            No balls available for this innings.
          </div>
        )}
      </div>
    </div>
  );
};

export default OversTab;
