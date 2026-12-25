export const variants = [
  "Classic",
  "Situational",
  "Hard Evidence",
  "Five Items or Less",
  "The Interrogation",
  "One Sentence",
  "Family Edition",
  "Absolute Chaos",
];
export const ratings = ["Sunday Dinner", "Family Roast", "After Dark"];
export const rules = [
  "Three pieces of evidence. Make them make sense.",
  "Explain three items found in a suspicious place.",
  "Follow your private instruction too.",
  "Work all five pieces into your answer.",
  "A winning author faces a surprise question.",
  "One sentence, twelve words at most.",
  "Explain why another player is involved.",
  "Surprise mix of captions, instructions and locations.",
];
export const words = (s: string) =>
  s.trim().split(/\s+/).filter(Boolean).length;
export function instruction(s: string) {
  return s.startsWith("=")
    ? "Include “" + s.slice(1) + "”"
    : s.startsWith("#")
      ? "Exactly " + s.slice(1) + " words"
      : s;
}
export const verdicts = ["Checks Out", "Highly Suspicious", "Straight to Jail"];
export const party = [0, 1, 2];
