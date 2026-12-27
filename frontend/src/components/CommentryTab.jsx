
import React from "react";

const CommentaryTab = ({
  balls,
  selectedInnings,
  getBallLabel,
  sectionStyle,
  mutedText,
  isDark,
}) => {
  const inningsBalls = balls.filter(
    (ball) => ball.innings === selectedInnings
  );

  return (
    <div className={`${sectionStyle} ${isDark ? "bg-[#111827]" : "bg-white"}`}>
      <h2 className="font-bold text-lg mb-4">
        Ball by Ball Commentary
      </h2>

      {inningsBalls
        .slice()
        .reverse()
        .map((ball) => (
          <div
            key={ball._id}
            className={`py-3 border-b ${
              isDark ? "border-gray-700" : "border-gray-200"
            }`}
          >
            <p className="text-xs text-emerald-500 font-semibold">
              Over {ball.over + 1} • {getBallLabel(ball)}
            </p>

            <p className="text-sm mt-1">
              {ball.commentary || "Commentary not available."}
            </p>
          </div>
        ))}

      {inningsBalls.length === 0 && (
        <p className={`text-center py-8 text-sm ${mutedText}`}>
          No commentary available.
        </p>
      )}
    </div>
  );
};

export default CommentaryTab;
