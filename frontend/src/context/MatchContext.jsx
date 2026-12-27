import React, { createContext, useState } from 'react'
import API from '../api/axios';

export const MatchContext = createContext();

export const MatchProvider = ({children}) => {
    const [matches, setMatches] = useState([]);
    const [scoreboards, setScoreboards] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchMatches = async () => {
        console.log("Fetching matches API");
        try {
            setLoading(true);
            setError(null);

            const {data} = await API.get("/matches");
            setMatches(data.matches);

            for (const match of data.matches) {
                if (match.status === "upcoming") {
                    continue;
                }

                if (match.status === "live" && match.currentInnings === 1) {
                    await fetchScoreboard(match._id, 1);
                } 
                else if (
                    match.status === "live" && match.currentInnings === 2
                ) {
                    await fetchScoreboard(match._id, 1);
                    await fetchScoreboard(match._id, 2);
                } 
                else if (match.status === "completed") {
                    await fetchScoreboard(match._id, 1);
                    await fetchScoreboard(match._id, 2);
                }
            }

        } catch (error) {
            setLoading(false);
            setError(error.response?.data?.message || "Failed to fetch matches")
        }finally{
            setLoading(false);
        }        
    }

    const fetchScoreboard = async (matchId, innings) => {
        try {
            const { data } = await API.get(
                `/matches/${matchId}/scoreboard?innings=${innings}`
            );

            setScoreboards((prev) => ({
                ...prev,
                [matchId]: {
                    ...prev[matchId],
                    [innings]: data
                }
            }));

        } catch (error) {
            console.log("Failed to fetch scoreboard:", error.message);
        }
    };



    useState(() => {
        fetchMatches();
    }, []);

    return (
        <MatchContext.Provider value={{matches, scoreboards, setScoreboards, loading, error}}>
            {children}
        </MatchContext.Provider>
    )
}