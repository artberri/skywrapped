import { describe, expect, it } from "vitest";
import { formatCount } from "./formatCount.ts";

describe("formatCount", () => {
	it.each([
		[0, "0"],
		[18_450, "18,450"],
		[99_999, "99,999"],
	])("shows %i exactly as %s, below 100,000", (count, expected) => {
		expect(formatCount(count)).toBe(expected);
	});

	it.each([
		[100_000, "100K"],
		[123_456, "123K"],
		[1_234_567, "1.2M"],
		[12_345_678, "12M"],
	])("shows %i compact as %s, from 100,000 up", (count, expected) => {
		expect(formatCount(count)).toBe(expected);
	});
});
