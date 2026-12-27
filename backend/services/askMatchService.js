import groq from "../config/groq.js";

const askMatchService = async (question, matchData) => {
  try {
    const prompt = `
You are an assistant for a live cricket match.

Answer the user's question using ONLY the match data provided below.

MATCH DATA:
${JSON.stringify(matchData, null, 2)}

USER QUESTION:
${question}

RULES:
- Use only the supplied match data.
- Never invent player names, scores, statistics, or events.
- If requested information is missing, say:
  "Sorry, I don't have enough match data to answer that question."
- Do not assume information not provided.
- Keep the answer short, clear, and natural.
- Return only the answer.
`;

    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.2,
    });

    const answer = response.choices[0]?.message?.content?.trim();

    if (!answer) {
      throw new Error("Empty AI response");
    }

    return answer;
  } catch (error) {
    
  console.error("Groq error:", {
    message: error.message,
    status: error.status,
    name: error.name,
  });

    console.error("Groq Ask the Match error:", error.message);
    throw new Error("Ask the Match is temporarily unavailable.");
  }
};

export default askMatchService;
