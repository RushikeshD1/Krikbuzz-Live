import React, { useContext, useState } from "react";
import { ThemeContext } from "../context/ThemeContext";
import matches from "../data/matches";
import MatchCard from "../components/MatchCard";
import MatchList from "../components/MatchList";

const HomePage = () => {
  const [activeTab, setActiveTab] = useState("All");
  const { theme } = useContext(ThemeContext);

  const tabs = ["All", "Live Now", "Upcoming", "Recent"];
  const isDark = theme === "dark";

  return (
    <div className={`min-h-screen py-0 pb-2 transition-colors ${
        isDark ? "bg-[#111827] text-white" : "bg-[#f3f6f8] text-gray-900"
      }`}>
      {/* Match Filters */}
      <div className={`w-full px-3 sm:px-5 py-2 ${
          isDark ? "bg-[#252525]" : "bg-[#444444]"
        }`}>
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 px-2 sm:px-4 py-1 rounded-full text-[10px] sm:text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab
                  ? "bg-gray-100 text-gray-900"
                  : isDark
                    ? "bg-[#383838] text-gray-300 hover:bg-[#444444]"
                    : "bg-[#333333] text-gray-300 hover:bg-[#292929]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Match List */}
      <div className="mt-6 px-3 sm:px-5 md:px-8">
        {/* Matches will be displayed here */}
        <MatchList activeTab={activeTab} />
      </div>
    </div>
  );
};

export default HomePage;
