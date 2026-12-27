
import { useEffect, useRef, useState } from "react";
import API from "../api/axios";


const useMatchDetails = (id) => {
  const [match, setMatch] = useState(null);
  const [balls, setBalls] = useState([]);
  const [isInitialDataLoaded, setIsInitialDataLoaded] = useState(false);

  const lastSeqRef = useRef(0);

  useEffect(() => {
    const fetchMatchDetails = async () => {
      try {
        setIsInitialDataLoaded(false);

        const { data } = await API.get(`/matches/${id}`);
        setMatch(data.match);

        const ballsResponse = await API.get(
          `/matches/${id}/balls?since=0`
        );

        const fetchedBalls = ballsResponse.data.balls || [];

        const uniqueBalls = [
          ...new Map(
            fetchedBalls.map((ball) => [ball.seq, ball])
          ).values(),
        ];

        setBalls(uniqueBalls);

        lastSeqRef.current =
          uniqueBalls.length > 0
            ? Math.max(...uniqueBalls.map((ball) => ball.seq))
            : 0;

        setIsInitialDataLoaded(true);
      } catch (error) {
        console.log("Failed to fetch match details:", error);
      }
    };

    fetchMatchDetails();
  }, [id]);

  return {
    match,
    setMatch,
    balls,
    setBalls,
    isInitialDataLoaded,
    lastSeqRef,
  };
};

export default useMatchDetails;
