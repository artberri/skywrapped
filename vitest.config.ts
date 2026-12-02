import { defineConfig } from "vitest/config";

// Separate from vite.config.ts so the SvelteKit plugin, which validates environment variables at
// startup, stays out of unit tests: they cover pure functions and must run without a .env.
export default defineConfig({
	test: {
		include: ["src/**/*.test.ts"],
		environment: "node",
		// Day and hour stats use the local timezone; pin it so results don't depend on the machine.
		env: { TZ: "UTC" },
	},
});
