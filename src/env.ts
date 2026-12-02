import { defineEnvVars } from "@sveltejs/kit/env";

const optional = (value: string | undefined) => value || undefined;

export const variables = defineEnvVars({
	PUBLIC_BASE_URL: {
		public: true,
		static: true,
		description: "Public URL of the app; empty in development",
	},
	PORT: { static: true },
	LOG_LEVEL: { static: true },
	COOKIE_SECRET: { static: true },
	PRIVATE_KEYS: { static: true, description: "JWKs from bin/gen-jwk, for production OAuth" },
	DATABASE_URL: { schema: optional },
	DATABASE_AUTH_TOKEN: { schema: optional },
});
