import React, { useEffect, useState } from "react";
import API from "../api/axios";
const LeaderBoard = ({ match, isDark }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data } = await API.get(
          `/matches/${match._id}/predictions/leaderboard`
        );

        setLeaderboard(data.leaderboard || []);
      } catch (error) {
        console.log("Leaderboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (match?._id) {
      fetchLeaderboard();
    }
  }, [match?._id]);

  return (
    <div
      className={`mt-4 p-4 rounded-xl border ${
        isDark
          ? "bg-gray-800 border-gray-700"
          : "bg-white border-gray-200"
      }`}
    >
      <h3 className="text-lg font-bold mb-4">
        Prediction Leaderboard
      </h3>

      {loading ? (
        <p className="text-sm text-center">Loading leaderboard...</p>
      ) : leaderboard.length === 0 ? (
        <p className="text-sm text-center text-gray-500">
          No predictions yet.
        </p>
      ) : (
        <div className="space-y-3">
          {leaderboard.map((user, index) => (
            <div
              key={user.userId}
              className={`flex items-center justify-between p-3 rounded-lg ${
                isDark ? "bg-gray-700" : "bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-bold text-emerald-500">
                  #{index + 1}
                </span>

                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-xs text-gray-500">
                    {user.totalPredictions} predictions
                  </p>
                </div>
              </div>

              <span className="font-bold text-emerald-500">
                {user.totalPoints} pts
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LeaderBoard;