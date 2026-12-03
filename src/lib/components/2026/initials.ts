const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });

/**
 * Up to two initials for a name or handle, as the 2026 slides show in place of an avatar:
 * "Sam Rivera" is "SR", "alice.bsky.social" is "AB". A word's first character is taken whole,
 * so an emoji or an accented letter is not cut in half.
 */
export const initials = (name: string): string =>
	name
		.split(/[\s.]+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((word) => graphemes.segment(word)[Symbol.iterator]().next().value?.segment ?? "")
		.join("")
		.toUpperCase();
