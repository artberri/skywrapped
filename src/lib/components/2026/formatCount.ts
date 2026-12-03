const exact = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", { notation: "compact" });

/**
 * Formats a count for a slide: exactly below 100,000 ("18,450"), compact from there up ("123K",
 * "1.2M"), so large numbers fit the slide. A fixed locale keeps the server and browser renders equal.
 */
export function formatCount(count: number): string {
	return count < 100_000 ? exact.format(count) : compact.format(count);
}
