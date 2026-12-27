
import React, { useState } from "react";
import API from "../api/axios";

const AskMatch = ({ match, isDark }) => {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAsk = async (e) => {
    e.preventDefault();

    if (!question.trim() || loading) return;

    const currentQuestion = question.trim();

    setMessages((prev) => [
      ...prev,
      { type: "question", text: currentQuestion },
    ]);

    setQuestion("");
    setError("");
    setLoading(true);

    try {
      const { data } = await API.post(
        `/matches/${match._id}/ask`,
        { question: currentQuestion },
      );

      setMessages((prev) => [
        ...prev,
        { type: "answer", text: data.answer },
      ]);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Ask the Match is temporarily unavailable.";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "What is the current score?",
    "How many wickets have fallen?",
    "What is the current run rate?",
    "How many runs were scored in the last over?",
  ];

  return (
    <div
      className={`mt-2 p-4 min-h-[65vh] ${
        isDark ? "bg-[#111827] text-white" : "bg-white text-gray-900"
      }`}
    >
      <h2 className="text-lg font-bold">Ask the Match</h2>
      <p className="text-sm text-gray-500 mt-1">
        Ask questions about {match.team1?.shortName} vs{" "}
        {match.team2?.shortName}.
      </p>

      {/* Suggested questions */}
      {messages.length === 0 && (
        <div className="mt-6">
          <p className="text-sm font-semibold mb-3">
            Try asking
          </p>

          <div className="flex flex-wrap gap-2">
            {suggestions.map((item) => (
              <button
                key={item}
                onClick={() => setQuestion(item)}
                className={`text-sm px-3 py-2 rounded-lg border ${
                  isDark
                    ? "border-gray-700 bg-gray-800 hover:bg-gray-700"
                    : "border-gray-200 bg-gray-50 hover:bg-gray-100"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Conversation */}
      <div className="mt-6 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.type === "question"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-4 py-3 text-sm ${
                message.type === "question"
                  ? "bg-emerald-600 text-white"
                  : isDark
                    ? "bg-gray-800"
                    : "bg-gray-100"
              }`}
            >
              {message.text}
            </div>
          </div>
        ))}

        {loading && (
          <p className="text-sm text-gray-500 italic">
            Thinking...
          </p>
        )}

        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}
      </div>

      {/* Question input */}
      <form onSubmit={handleAsk} className="mt-6 flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask anything about this match..."
          maxLength={300}
          disabled={loading}
          className={`flex-1 min-w-0 rounded-lg border px-3 py-3 text-sm outline-none focus:border-emerald-500 ${
            isDark
              ? "bg-gray-800 border-gray-700 text-white"
              : "bg-white border-gray-300 text-gray-900"
          }`}
        />

        <button
          type="submit"
          disabled={!question.trim() || loading}
          className="px-5 rounded-lg bg-emerald-600 text-white text-sm font-semibold disabled:opacity-50"
        >
          Ask
        </button>
      </form>
    </div>
  );
};

export default AskMatch;
