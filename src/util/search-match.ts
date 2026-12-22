/**
 * Splits `query` into whitespace-separated tokens and checks that every token appears
 * somewhere in `label`, case-insensitively and in any order. An empty query matches everything.
 */
export function matchesSearchTokens(label: string, query: string): boolean {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return true;
  }
  const haystack = label.toLowerCase();
  return tokens.every(token => haystack.includes(token));
}
