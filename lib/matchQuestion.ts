function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * Finds the knowledge base entry that best fits what a visitor typed.
 * A keyword counts when it starts a word in the text, so "pric" finds "pricing" but "where" does not
 * find "somewhere". The entry with the most keywords wins; the first one wins a tie. No match gives null.
 */
export function matchQuestion<T extends { keywords: string[] }>(text: string, entries: T[]): T | null {
  const padded = ` ${normalize(text)}`;
  if (padded.trim() === "") return null;
  let best: T | null = null;
  let bestScore = 0;
  for (const entry of entries) {
    const score = entry.keywords.filter((kw) => padded.includes(` ${normalize(kw)}`)).length;
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return best;
}
