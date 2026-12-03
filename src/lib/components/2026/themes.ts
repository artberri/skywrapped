/**
 * The four colour themes of the 2026 edition. `a`, `b` and `c` colour a slide's moving background;
 * `accent` colours its headline and numbers, a lighter tone that reads on the dark ground.
 */
export interface Theme {
	readonly a: string;
	readonly b: string;
	readonly c: string;
	readonly accent: string;
}

export const themes = {
	violet: { a: "#6E5BFF", b: "#B6F25C", c: "#3A2FB8", accent: "#A99BFF" },
	coral: { a: "#FF6B5A", b: "#33D6C2", c: "#3D6BFF", accent: "#FF8F80" },
	lime: { a: "#B6F25C", b: "#7A5CFF", c: "#2FB8A0", accent: "#C9F56E" },
	blue: { a: "#1185FE", b: "#FF7DC8", c: "#7A5CFF", accent: "#7CC2FF" },
} as const satisfies Record<string, Theme>;
