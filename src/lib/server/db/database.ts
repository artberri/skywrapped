import { dev } from "$app/env";
import { DATABASE_AUTH_TOKEN, DATABASE_URL, LOG_LEVEL } from "$app/env/private";
import { createClient } from "@libsql/client/web";
import { drizzle } from "drizzle-orm/libsql/web";
import * as schema from "./schema";

if (!DATABASE_URL) {
	throw new Error("DATABASE_URL is not set");
}

if (!dev && !DATABASE_AUTH_TOKEN) {
	throw new Error("DATABASE_AUTH_TOKEN is not set");
}

const client = createClient({
	url: DATABASE_URL,
	authToken: DATABASE_AUTH_TOKEN,
});

export type Database = ReturnType<typeof drizzle>;

export const createDb = (): Database => {
	return drizzle(client, { schema, logger: LOG_LEVEL === "debug" });
};
