
import React, { useEffect, useRef, useState } from "react";
import API from "../api/axios";

const LiveTab = ({
  match,
  currentOver,
  currentOverBalls,
  getBallLabel,
  getScoreText,
  sectionStyle,
  isDark,
  chatMessages,
  setChatMessages,
}) => {
  const [selectedBucket, setSelectedBucket] = useState("");
  const [submittedOver, setSubmittedOver] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [overResult, setOverResult] = useState(null);

  // Chat states
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  const legalBalls = currentOverBalls.filter(
    (ball) => ball.isLegalDelivery,
  ).length;

  const isOverComplete = legalBalls === 6;
  const nextOver = currentOver + 1;

  // Load previous chat messages
  useEffect(() => {
    const fetchChatMessages = async () => {
      try {
        const { data } = await API.get(`/matches/${match._id}/chat`);

        setChatMessages((prev) => {
          const combined = [...data.messages, ...prev];
          return combined.filter(
            (item, index, arr) =>
              arr.findIndex((msg) => msg._id === item._id) === index,
          );
        });
      } catch (error) {
        console.log("Failed to fetch chat messages:", error);
      }
    };

    if (match?._id && match.status === "live") {
      fetchChatMessages();
    }
  }, [match?._id, match?.status, setChatMessages]);

  // Scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Send chat message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!chatInput.trim() || chatLoading) return;

    try {
      setChatLoading(true);

      const { data } = await API.post(`/matches/${match._id}/chat`, {
        message: chatInput.trim(),
      });

      setChatMessages((prev) => {
        if (prev.some((item) => item._id === data.chat._id)) {
          return prev;
        }

        return [...prev, data.chat];
      });

      setChatInput("");
    } catch (error) {
      console.log("Chat error:", error);
      alert(error.response?.data?.message || "Failed to send message");
    } finally {
      setChatLoading(false);
    }
  };

  useEffect(() => {
    setSelectedBucket("");
    setMessage("");
  }, [currentOver, match.currentInnings]);

  useEffect(() => {
    const fetchOverResult = async () => {
      if (!isOverComplete) {
        setOverResult(null);
        return;
      }

      try {
        const { data } = await API.get(
          `/matches/${match._id}/predictions/result`,
          {
            params: {
              innings: match.currentInnings,
              over: currentOver,
            },
          },
        );

        setOverResult(data);
      } catch (error) {
        console.log("Failed to fetch over result:", error);
      }
    };

    fetchOverResult();
  }, [isOverComplete, currentOver, match._id, match.currentInnings]);

  const handlePrediction = async () => {
    if (!selectedBucket || !isOverComplete) return;

    try {
      setLoading(true);
      setMessage("");

      const { data } = await API.post(`/matches/${match._id}/predictions`, {
        innings: match.currentInnings,
        over: nextOver,
        bucket: selectedBucket,
      });

      setSubmittedOver(nextOver);
      setMessage(data.message || "Prediction submitted successfully.");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to submit prediction.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${sectionStyle} ${isDark ? "bg-[#111827]" : "bg-white"}`}>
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
        <>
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
            <h3 className="font-bold text-sm mb-3">Over {currentOver + 1}</h3>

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

          {/* Predictions */}
          {isOverComplete && (
            <div
              className={`mt-4 p-4 rounded-xl border shadow-xl transition-all duration-300 ${
                isDark
                  ? "bg-gradient-to-br from-blue-500 via-blue-700 to-cyan-800 border-blue-400 shadow-blue-500/60"
                  : "bg-gradient-to-br from-blue-300 via-sky-400 to-cyan-400 border-blue-400 shadow-blue-400/60"
              }`}
            >
              <h3 className="font-bold text-base mb-1 text-blue-950">
                Predict Over {currentOver + 2}
              </h3>

              <p className="text-sm mb-4 text-blue-950">
                Predict the total runs in the next over.
              </p>

              <div className="flex gap-3">
                {["0-5", "6-10", "11+"].map((bucket) => (
                  <button
                    key={bucket}
                    onClick={() => setSelectedBucket(bucket)}
                    disabled={submittedOver === nextOver}
                    className={`flex-1 py-3 rounded-lg border text-sm font-bold transition-all duration-300 ${
                      selectedBucket === bucket
                        ? "bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-700 text-blue-950 border-blue-300 shadow-lg shadow-blue-900/40 ring-1 ring-blue-300"
                        : isDark
                          ? "bg-gradient-to-br from-gray-700 to-slate-800 border-gray-600 text-white hover:from-gray-600 hover:to-slate-700"
                          : "bg-gradient-to-br from-white via-blue-50 to-indigo-100 border-blue-200 text-blue-900 shadow-sm hover:shadow-md hover:from-blue-100 hover:to-indigo-100"
                    } disabled:opacity-100`}
                  >
                    {bucket}
                  </button>
                ))}
              </div>

              <button
                onClick={handlePrediction}
                disabled={
                  !selectedBucket || loading || submittedOver === nextOver
                }
                className="w-full mt-4 py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 text-black font-bold shadow-lg shadow-green-900/20 hover:from-emerald-600 hover:to-green-700 transition-all disabled:opacity-50"
              >
                {loading
                  ? "Submitting..."
                  : submittedOver === nextOver
                    ? "Prediction Submitted"
                    : "Submit Prediction"}
              </button>

              {overResult && (
                <div className="mt-4 p-3 rounded-lg bg-green-100 border border-green-300">
                  <h4 className="font-bold text-green-950 mb-2">Over Result</h4>

                  <p className="text-green-900 text-sm">
                    Actual Runs: <strong>{overResult.actualRuns}</strong>
                  </p>

                  <p className="text-green-900 text-sm">
                    Actual Bucket: <strong>{overResult.actualBucket}</strong>
                  </p>

                  {overResult.prediction ? (
                    <>
                      <p className="text-green-900 text-sm">
                        Your Prediction:{" "}
                        <strong>{overResult.prediction.bucket}</strong>
                      </p>

                      <p className="text-green-900 text-sm">
                        Points Earned:{" "}
                        <strong>{overResult.prediction.points}</strong>
                      </p>
                    </>
                  ) : (
                    <p className="text-green-900 text-sm">
                      You did not predict this over.
                    </p>
                  )}
                </div>
              )}

              {message && (
                <p className="text-sm mt-3 text-center text-green-950 font-semibold">
                  {message}
                </p>
              )}
            </div>
          )}

          {/* Live Chat */}
          <div
            className={`mt-5 p-4 rounded-xl border ${
              isDark
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <h3 className="font-bold text-base mb-3">Fan Chat</h3>

            <div className="h-64 overflow-y-auto space-y-3 mb-4 pr-2">
              {chatMessages.length === 0 ? (
                <p className="text-sm text-center text-gray-500 py-10">
                  No messages yet. Start the conversation!
                </p>
              ) : (
                chatMessages.map((chat) => (
                  <div key={chat._id}>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-sm font-semibold text-emerald-500">
                        {chat.userId?.name || "Fan"}
                      </span>

                      <span className="text-xs text-gray-500">
                        {new Date(chat.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <p
                      className={`text-sm mt-1 break-words ${
                        isDark ? "text-gray-200" : "text-gray-700"
                      }`}
                    >
                      {chat.message}
                    </p>
                  </div>
                ))
              )}

              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type your message..."
                maxLength={500}
                className={`flex-1 min-w-0 px-3 py-2 rounded-lg border outline-none text-sm ${
                  isDark
                    ? "bg-gray-900 border-gray-700 text-white placeholder-gray-500"
                    : "bg-gray-50 border-gray-300 text-gray-900"
                }`}
              />

              <button
                type="submit"
                disabled={!chatInput.trim() || chatLoading}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm disabled:opacity-50"
              >
                {chatLoading ? "Sending..." : "Send"}
              </button>
            </form>
          </div>
        </>
      ) : (
        <p className="text-center text-sm">Match has not started yet.</p>
      )}
    </div>
  );
};

export default LiveTab;
