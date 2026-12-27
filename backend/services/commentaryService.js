import ai from "../config/gemini.js";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const generateBallCommentary = async (ball, onQuotaExceeded) => {
  const prompt = `
    Generate one short cricket commentary line using only these ball details.

    Innings: ${ball.innings}
    Over number: ${ball.over + 1}
    Ball number: ${ball.ball}
    Runs: ${ball.runs}
    Extras: ${ball.extras}
    Total runs: ${ball.totalRuns}
    Wicket: ${ball.wicket}
    Legal delivery: ${ball.isLegalDelivery}

    Rules:
    - Mention the exact over and ball number provided.
    - Never change or calculate the over or ball number.
    - If runs are 0, describe it as a dot ball.
    - If runs are greater than 0, describe the runs scored.
    - If wicket is true, mention a wicket.
    - Return only one short sentence.
    - Do not invent player names or statistics.
  `;

  while (true) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
      });

      const commentary = response.text?.trim();

      if (!commentary) {
        throw new Error("Empty AI response");
      }

      console.log("Gemini commentary generated:", commentary);
      return commentary;
    } catch (error) {
      const errorMessage = error.message || "";

      const isQuotaError =
        error.status === 429 ||
        error.code === 429 ||
        /429|RESOURCE_EXHAUSTED|quota/i.test(errorMessage);

      if (isQuotaError) {
        console.log("Gemini quota exceeded. Retrying in 30 seconds...");

        try {
          await onQuotaExceeded?.();
        } catch (callbackError) {
          console.error("Quota message update error:", callbackError.message);
        }

        await wait(30000);
        continue;
      }

      console.error("AI commentary error:", errorMessage);
      return "Commentary temporarily unavailable.";
    }
  }
};

export default generateBallCommentary;