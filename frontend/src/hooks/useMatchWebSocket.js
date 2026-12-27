import { useEffect } from "react";

const useMatchWebSocket = ({
  match,
  isInitialDataLoaded,
  lastSeqRef,
  setBalls,
  setScoreboards,
  setChatMessages,
}) => {
  useEffect(() => {
    if (!match?._id || !isInitialDataLoaded) return;

    const lastSeq = lastSeqRef.current;

    const ws = new WebSocket(
      `ws://https://krikbuzz-live-1-mc6i.onrender.com/ws?matchId=${match._id}&since=${lastSeq}`,
    );

    ws.onopen = () => {
      console.log("WebSocket connected");
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      // Receive chat messages
      if (data.type === "chat") {
        

        setChatMessages((prev) => {
          if (prev.some((item) => item._id === data.message._id)) {
            return prev;
          }

          return [...prev, data.message];
        });

        return;
      }

      // Receive AI commentary
        if (data.type === "commentary") {
          setBalls((prev) =>
            prev.map((ball) =>
              ball.seq === data.seq
                ? { ...ball, commentary: data.commentary }
                : ball,
            ),
          );

          return;
        }

      // Receive ball updates
      if (data.type !== "ball") return;

      const ball =
        data.ball && typeof data.ball === "object" ? data.ball : data;

      const seq = ball.seq;

      if (seq <= lastSeqRef.current) return;

      lastSeqRef.current = seq;

      setBalls((prev) => {
        if (prev.some((item) => item.seq === seq)) return prev;

        return [...prev, ball].sort((a, b) => a.seq - b.seq);
      });

      setScoreboards((prev) => {
        const innings = ball.innings;
        const currentScoreboard = prev[match._id]?.[innings];

        if (!currentScoreboard) return prev;

        const totalRuns = ball.totalRuns;
        const updatedLegalBalls =
          currentScoreboard.legalBalls + (ball.isLegalDelivery ? 1 : 0);

        const runs = currentScoreboard.runs + totalRuns;

        return {
          ...prev,
          [match._id]: {
            ...prev[match._id],
            [innings]: {
              ...currentScoreboard,
              runs,
              wickets: currentScoreboard.wickets + (ball.wicket ? 1 : 0),
              legalBalls: updatedLegalBalls,
              overs: `${Math.floor(updatedLegalBalls / 6)}.${updatedLegalBalls % 6}`,
              runRate:
                updatedLegalBalls === 0
                  ? 0
                  : Number((runs / (updatedLegalBalls / 6)).toFixed(2)),
            },
          },
        };
      });
    };

    ws.onerror = (error) => {
      console.log("WebSocket error:", error);
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
    };

    return () => {
      ws.close();
    };
  }, [
    match?._id,
    isInitialDataLoaded,
    setBalls,
    setScoreboards,
    setChatMessages,
    lastSeqRef,
  ]);
};

export default useMatchWebSocket;
