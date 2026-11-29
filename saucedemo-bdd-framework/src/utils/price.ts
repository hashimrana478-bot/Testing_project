/** "$29.99" -> 29.99, "Item total: $39.98" -> 39.98 */
export function parsePrice(text: string): number {
  const match = text.match(/\d+(?:\.\d+)?/);
  if (!match) {
    throw new Error(`No price found in "${text}"`);
  }
  return Number(match[0]);
}

/** Round to cents so float noise (0.1 + 0.2) doesn't fail comparisons. */
export const toCents = (amount: number): number => Math.round(amount * 100);
