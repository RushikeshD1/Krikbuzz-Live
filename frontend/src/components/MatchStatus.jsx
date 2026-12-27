import React, { useContext, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { ThemeContext } from "../context/ThemeContext";
import { MatchContext } from "../context/MatchContext";
import LiveTab from "./LiveTab";
import useMatchDetails from "../hooks/useMatchDetails";
import useMatchWebSocket from "../hooks/useMatchWebSocket";
import InfoTab from "./InfoTab";
import ScorecardTab from "./ScorecardTab";
import OversTab from "./OversTab";
import LeaderBoard from "../pages/LeaderBoard";
import AskMatch from "./AskMatch";

const MatchStatus = () => {
  const { id } = useParams();

  const [selectedInnings, setSelectedInnings] = useState(1);
  const [activeTab, setActiveTab] = useState("Live");
  const [chatMessages, setChatMessages] = useState([]);

  const { theme } = useContext(ThemeContext);
  const { scoreboards, setScoreboards } = useContext(MatchContext);

  const { match, balls, setBalls, isInitialDataLoaded, lastSeqRef } =
    useMatchDetails(id);

  useMatchWebSocket({
  match,
  isInitialDataLoaded,
  lastSeqRef,
  setBalls,
  setScoreboards,
  setChatMessages,
});

  const isDark = theme === "dark";

  const matchScoreboards = scoreboards?.[id] || {};

  const currentScore = matchScoreboards?.[match?.currentInnings];

  const legalBalls =
    currentScore?.legalBalls ??
    match?.[`innings${match.currentInnings}`]?.legalBalls ??
    0;

  // Group deliveries by over
  const groupedOvers = balls
    .filter((ball) => ball.innings === selectedInnings)
    .filter(
      (ball, index, self) =>
        index === self.findIndex((item) => item.seq === ball.seq),
    )
    .reduce((groups, ball) => {
      if (!groups[ball.over]) {
        groups[ball.over] = [];
      }

      groups[ball.over].push(ball);

      return groups;
    }, {});

  const sortedOvers = Object.entries(groupedOvers).sort(
    (a, b) => Number(b[0]) - Number(a[0]),
  );

  const overs = Object.values(
    balls
      .filter((ball) => ball.innings === selectedInnings)
      .reduce((groups, ball) => {
        if (!groups[ball.over]) {
          groups[ball.over] = {
            over: ball.over,
            balls: [],
            totalRuns: 0,
          };
        }

        groups[ball.over].balls.push(ball);
        groups[ball.over].totalRuns += ball.totalRuns;

        return groups;
      }, {}),
  ).sort((a, b) => b.over - a.over);

  const getBallLabel = (ball) => {
    if (ball.wicket) return "W";
    if (!ball.isLegalDelivery) return "EX";
    if (ball.totalRuns === 0) return "•";

    return ball.totalRuns;
  };

  const getScore = (innings) => matchScoreboards?.[innings];

  const getScoreText = (innings) => {
    const score = getScore(innings);

    if (!score) return "Score unavailable";

    return `${score.runs}/${score.wickets} (${score.overs} Overs)`;
  };

  const currentInningsBalls = balls.filter(
    (ball) => Number(ball.innings) === Number(match?.currentInnings),
  );

  const latestBall = currentInningsBalls.reduce(
    (latest, ball) => (!latest || ball.seq > latest.seq ? ball : latest),
    null,
  );

  const currentOver = latestBall ? latestBall.over : 0;

  const currentOverBalls = currentInningsBalls.filter(
    (ball) => Number(ball.over) === Number(currentOver),
  );

  const sectionStyle = ` mt-2 px-4 py-4 ${
    isDark ? "bg-gray-800" : "bg-gray-50 border border-gray-200"
  }`;

  const mutedText = isDark ? "text-gray-400" : "text-gray-500";

  if (!match) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading match...
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors ${
        isDark ? " text-white" : " text-gray-900"
      }`}
    >
      {/* Match Header */}
      <div
        className={`px-4 py-4 mt-2 mb-2 ${isDark ? "bg-[#111827]" : "bg-white"}`}
      >
        <h1 className="text-lg sm:text-xl font-bold">
          {match.team1?.name} vs {match.team2?.name}
        </h1>

        <div className={`flex flex-wrap gap-2 text-xs mt-2 ${mutedText}`}>
          <span>
            <span className="font-bold">Series:</span> {match.name}
          </span>

          <span>•</span>

          <span>
            <span className="font-bold">Venue:</span> {match.venue}
          </span>

          <span>•</span>

          <p>
            <span className="font-semibold">Date & Time:</span>{" "}
            {new Date(match.startTime).toLocaleString("en-IN", {
              weekday: "long",
              month: "long",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div
        className={`flex items-center gap-6 px-4 border-b-2 overflow-x-auto ${
          isDark ? "border-gray-700 bg-[#111827]" : "border-gray-200 bg-white"
        }`}
      >
        {["Info", "Live", "Scorecard", "Overs", "Commentary", "Ask", "LeaderBoard"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-3 text-sm whitespace-nowrap font-medium border-b-4 transition-colors ${
              activeTab === tab
                ? "text-emerald-500 border-emerald-500"
                : isDark
                  ? "text-gray-400 border-transparent hover:text-white"
                  : "text-gray-600 border-transparent hover:text-emerald-600"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* LIVE TAB */}
      {activeTab === "Live" && (
        <LiveTab
            match={match}
            currentOver={currentOver}
            currentOverBalls={currentOverBalls}
            getBallLabel={getBallLabel}
            getScoreText={getScoreText}
            sectionStyle={sectionStyle}
            isDark={isDark}
            chatMessages={chatMessages}
            setChatMessages={setChatMessages}
        />
        )}

      {/* INFO TAB */}
      {activeTab === "Info" && (
        <InfoTab
            match={match}
            sectionStyle={sectionStyle}
            isDark={isDark}
        />
        )}

      {/* SCORECARD TAB */}
      {activeTab === "Scorecard" && (
        <ScorecardTab
            match={match}
            balls={balls}
            matchScoreboards={matchScoreboards}
            selectedInnings={selectedInnings}
            setSelectedInnings={setSelectedInnings}
            isDark={isDark}
            sectionStyle={sectionStyle}
        />
        )}

      {/* OVERS TAB */}
        {activeTab === "Overs" && (
        <OversTab
            overs={overs}
            match={match}
            selectedInnings={selectedInnings}
            setSelectedInnings={setSelectedInnings}
            getBallLabel={getBallLabel}
            sectionStyle={sectionStyle}
            mutedText={mutedText}
            isDark={isDark}
        />
        )}

      {/* COMMENTARY TAB */}
      {activeTab === "Commentary" && (
        <div
          className={`${sectionStyle} ${isDark ? "bg-[#111827]" : "bg-white"}`}
        >
          <h2 className="font-bold text-lg mb-4">Ball by Ball Commentary</h2>

          {balls
            .filter((ball) => ball.innings === selectedInnings)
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

                <div className="text-sm mt-1">
                  {ball.commentary ? (
                    <p>{ball.commentary}</p>
                  ) : (
                    <p className="text-gray-400 italic">Generating commentary...</p>
                  )}
                </div>
              </div>
            ))}

          {balls.filter((ball) => ball.innings === selectedInnings).length ===
            0 && (
            <p className={`text-center py-8 text-sm ${mutedText}`}>
              No commentary available.
            </p>
          )}
        </div>
      )}

      {/* LEADERBOARD TAB */}
      {activeTab === "LeaderBoard" && (
        <LeaderBoard match={match} isDark={isDark} />
      )}

      {/* ASK THE MATCH TAB */}
      {activeTab === "Ask" && (
        <AskMatch match={match} isDark={isDark} />
      )}

    </div>
  );
};

export default MatchStatus;
