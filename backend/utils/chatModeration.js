const abusiveWords = [
  "fuck",
  "fucking",
  "fucked",
  "fucker",
  "motherfucker",
  "shit",
  "bullshit",
  "bitch",
  "bastard",
  "asshole",
  "dick",
  "pussy",
  "cunt",
  "slut",
  "whore",
  "nigger",
  "faggot",
];

const containsAbusiveWords = (message) => {
  const normalizedMessage = message.toLowerCase();

  return abusiveWords.some((word) => {
    const pattern = new RegExp(`\\b${word}\\b`, "i");
    return pattern.test(normalizedMessage);
  });
};

export default containsAbusiveWords;
