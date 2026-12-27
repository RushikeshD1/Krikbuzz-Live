import React from "react";

const ScorecardTab = ({
  match,
  balls,
  matchScoreboards,
  selectedInnings,
  setSelectedInnings,
  isDark,
  sectionStyle,
}) => {
  return (
    <div
      className={`${sectionStyle} ${isDark ? "bg-[#111827]" : "bg-white"}`}
    >
      {/* Match Result */}
      {match.status === "completed" && (
        <p className="text-sm text-blue-500 font-medium">{match.result}</p>
      )}

      {/* Innings Selector */}
      <div className="flex gap-2 overflow-x-auto py-2">
        {[1, 2].map((innings) => {
          const team = innings === 1 ? match.team1 : match.team2;

          return (
            <button
              key={innings}
              onClick={() => setSelectedInnings(innings)}
              className={`rounded-full px-4 py-2 text-sm whitespace-nowrap ${
                selectedInnings === innings
                  ? "bg-emerald-600 text-white"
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

      {/* Innings Summary */}
      {(() => {
        const inningsBalls = balls.filter(
          (ball) => ball.innings === selectedInnings
        );

        const score = matchScoreboards?.[selectedInnings];

        const totalExtras = inningsBalls.reduce(
          (total, ball) => total + (ball.extras || 0),
          0
        );

        let cumulativeRuns = 0;
        let wicketCount = 0;

        const fallOfWickets = [];

        inningsBalls.forEach((ball) => {
          cumulativeRuns += ball.totalRuns || 0;

          if (ball.wicket) {
            wicketCount++;

            fallOfWickets.push({
              wicket: wicketCount,
              score: `${cumulativeRuns}-${wicketCount}`,
              over: `${ball.over + 1}.${
                inningsBalls.filter(
                  (b) =>
                    b.over === ball.over &&
                    b.seq <= ball.seq &&
                    b.isLegalDelivery
                ).length
              }`,
            });
          }
        });

        return (
          <>
            {/* Extras */}
            <div className="border-b border-gray-200">
              <div className="flex justify-between py-3 text-sm">
                <span className="font-semibold">Extras</span>
                <span>
                  <b>{totalExtras}</b>
                </span>
              </div>
            </div>

            {/* Total */}
            <div className="border-b border-gray-200">
              <div className="flex justify-between py-3 text-sm">
                <span className="font-semibold">Total</span>
                <span>
                  <b>
                    {score?.runs ?? 0}-{score?.wickets ?? 0}
                  </b>{" "}
                  ({score?.overs ?? "0.0"} Overs
                  {score?.runRate != null && `, RR: ${score.runRate}`})
                </span>
              </div>
            </div>

            {/* Fall of Wickets */}
            <div>
              <h3 className="font-bold text-sm py-3">Fall of Wickets</h3>

              <div
                className={`grid grid-cols-3 px-2 py-3 text-sm font-semibold ${
                  isDark ? "bg-gray-700" : "bg-gray-200"
                }`}
              >
                <span>Wicket</span>
                <span className="text-center">Score</span>
                <span className="text-center">Over</span>
              </div>

              {fallOfWickets.map((wicket) => (
                <div
                  key={wicket.wicket}
                  className={`grid grid-cols-3 px-2 py-3 text-sm border-b ${
                    isDark ? "border-gray-700" : "border-gray-200"
                  }`}
                >
                  <span>Wicket {wicket.wicket}</span>
                  <span className="text-center">{wicket.score}</span>
                  <span className="text-center">{wicket.over}</span>
                </div>
              ))}

              {fallOfWickets.length === 0 && (
                <p className="text-center py-6 text-sm text-gray-500">
                  No wickets yet.
                </p>
              )}
            </div>
          </>
        );
      })()}
    </div>
  );
};

export default ScorecardTab;