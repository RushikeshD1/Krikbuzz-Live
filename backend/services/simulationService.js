// Generate a random delivery outcome
export const generateBallOutcome = (
  battingStrength,
  bowlingStrength
) => {
  // Calculate batting advantage
  const advantage = (battingStrength - bowlingStrength) / 100;

  // Possible delivery outcomes
  const outcomes = [
    { type: "dot", runs: 0, extras: 0, wicket: false, isLegalDelivery: true, weight: 30 },
    { type: "one", runs: 1, extras: 0, wicket: false, isLegalDelivery: true, weight: 25 },
    { type: "two", runs: 2, extras: 0, wicket: false, isLegalDelivery: true, weight: 12 },
    { type: "three", runs: 3, extras: 0, wicket: false, isLegalDelivery: true, weight: 2 },
    { type: "four", runs: 4, extras: 0, wicket: false, isLegalDelivery: true, weight: 15 },
    { type: "six", runs: 6, extras: 0, wicket: false, isLegalDelivery: true, weight: 10 },
    { type: "wicket", runs: 0, extras: 0, wicket: true, isLegalDelivery: true, weight: 4 },
    { type: "wide", runs: 0, extras: 1, wicket: false, isLegalDelivery: false, weight: 1 },
    { type: "no-ball", runs: 0, extras: 1, wicket: false, isLegalDelivery: false, weight: 1 }
  ];

  // Adjust outcomes based on team strengths
  outcomes[0].weight *= 1 - advantage * 0.3;
  outcomes[1].weight *= 1 + advantage * 0.1;
  outcomes[2].weight *= 1 + advantage * 0.2;
  outcomes[4].weight *= 1 + advantage * 0.8;
  outcomes[5].weight *= 1 + advantage;
  outcomes[6].weight *= 1 - advantage * 0.7;

  // Calculate total weight
  const totalWeight = outcomes.reduce(
    (total, outcome) => total + outcome.weight,
    0
  );

  // Generate random value
  let random = Math.random() * totalWeight;

  // Select outcome
  for (const outcome of outcomes) {
    random -= outcome.weight;

    if (random < 0) {
      return {
        type: outcome.type,
        runs: outcome.runs,
        extras: outcome.extras,
        totalRuns: outcome.runs + outcome.extras,
        wicket: outcome.wicket,
        isLegalDelivery: outcome.isLegalDelivery
      };
    }
  }
};