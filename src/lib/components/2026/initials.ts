// Intl.Segmenter is missing from older browsers (Firefox before 125), which fall back to the first
// code point, so an emoji made of several code points can come out cut.
const graphemes =
	typeof Intl.Segmenter === "function"
		? new Intl.Segmenter(undefined, { granularity: "grapheme" })
		: undefined;

const firstCharacter = (word: string): string =>
	graphemes
		? (graphemes.segment(word)[Symbol.iterator]().next().value?.segment ?? "")
		: String.fromCodePoint(word.codePointAt(0) ?? 0x20);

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
		.map(firstCharacter)
		.join("")
		.trim()
		.toUpperCase();
