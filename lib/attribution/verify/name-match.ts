import "server-only";

type NameLocation = {
  id: string;
  name: string;
  address?: string | null;
};

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function jaccardSim(a: string, b: string) {
  const aTokens = new Set(normalize(a).split(" ").filter(Boolean));
  const bTokens = new Set(normalize(b).split(" ").filter(Boolean));
  if (!aTokens.size && !bTokens.size) return 1;

  let intersection = 0;
  for (const token of aTokens) {
    if (bTokens.has(token)) intersection += 1;
  }

  const union = new Set([...aTokens, ...bTokens]).size;
  return union === 0 ? 0 : intersection / union;
}

export function levenshteinSim(a: string, b: string) {
  const left = normalize(a);
  const right = normalize(b);
  if (!left && !right) return 1;
  if (!left || !right) return 0;

  const matrix = Array.from({ length: left.length + 1 }, (_, row) =>
    Array.from({ length: right.length + 1 }, (_, col) =>
      row === 0 ? col : col === 0 ? row : 0,
    ),
  );

  for (let row = 1; row <= left.length; row += 1) {
    for (let col = 1; col <= right.length; col += 1) {
      const cost = left[row - 1] === right[col - 1] ? 0 : 1;
      matrix[row][col] = Math.min(
        matrix[row - 1][col] + 1,
        matrix[row][col - 1] + 1,
        matrix[row - 1][col - 1] + cost,
      );
    }
  }

  const distance = matrix[left.length][right.length];
  const maxLength = Math.max(left.length, right.length);
  return maxLength === 0 ? 1 : 1 - distance / maxLength;
}

export function combinedMerchantMatch(
  receiptMerchantName: string,
  locations: NameLocation[],
) {
  return locations
    .map((location) => {
      const target = [location.name, location.address].filter(Boolean).join(" ");
      const jaccard = jaccardSim(receiptMerchantName, target);
      const levenshtein = levenshteinSim(receiptMerchantName, target);
      return {
        location_id: location.id,
        confidence: jaccard * 0.6 + levenshtein * 0.4,
      };
    })
    .sort((a, b) => b.confidence - a.confidence);
}
