/**
 * Deletes everything Sky Wrapped stores about one account, for a GDPR erasure request:
 * its Wrappeds (every year) and its OAuth session. Run from your machine against the database
 * named in an env file:
 *
 *   pnpm run user:delete <handle-or-did>              dry run against .env.prod
 *   pnpm run user:delete <handle-or-did> --yes        delete
 *   pnpm run user:delete <handle-or-did> --env .env
 *
 * (Not --env-file: Node takes that flag for itself, even after the script name.)
 * The env file needs DATABASE_URL, and DATABASE_AUTH_TOKEN for Turso. Only that file is read,
 * never the shell's environment, so the target is always the one printed at the start.
 */
import { AtprotoHandleResolverNode } from "@atproto-labs/handle-resolver-node";
import { createClient, type Client, type InValue } from "@libsql/client";
import { readFileSync } from "node:fs";
import { parseArgs, parseEnv } from "node:util";

interface Target {
	dids: string[];
	handles: string[];
}

const usage = "Usage: pnpm run user:delete <handle-or-did> [--yes] [--env <path>]";

const fail = (message: string): never => {
	console.error(message);
	process.exit(1);
};

/** A text or number column, as a string; anything else means the schema isn't what this script expects. */
const text = (value: unknown): string =>
	typeof value === "string" || typeof value === "number"
		? String(value)
		: fail(`Unexpected column value: ${typeof value}`);

const placeholders = (values: readonly unknown[]): string => values.map(() => "?").join(", ");

const normaliseHandle = (input: string): string => input.trim().replace(/^@/, "").toLowerCase();

/** The DIDs to delete: the input itself, or the accounts stored under that handle, or failing that, its live owner. */
async function findTarget(db: Client, input: string): Promise<Target> {
	if (input.startsWith("did:")) {
		const rows = await db.execute({
			sql: "SELECT DISTINCT handle FROM wrapped WHERE did = ?",
			args: [input],
		});
		return { dids: [input], handles: rows.rows.map((row) => text(row.handle)) };
	}

	const handle = normaliseHandle(input);
	const stored = await db.execute({
		sql: "SELECT DISTINCT did FROM wrapped WHERE lower(handle) = ?",
		args: [handle],
	});
	let dids = stored.rows.map((row) => text(row.did));
	if (dids.length === 0) {
		// Not stored under that handle: the account may have renamed since its last Wrapped.
		const resolved = await new AtprotoHandleResolverNode({
			fallbackNameservers: ["1.1.1.1", "8.8.8.8"],
		}).resolve(handle);
		if (resolved) {
			console.log(`No Wrapped stored under @${handle}; it resolves to ${resolved} today.`);
			dids = [resolved];
		}
	}
	if (dids.length === 0) {
		return { dids: [], handles: [handle] };
	}
	const handles = await db.execute({
		sql: `SELECT DISTINCT handle FROM wrapped WHERE did IN (${placeholders(dids)})`,
		args: dids,
	});
	return { dids, handles: [...new Set([handle, ...handles.rows.map((row) => text(row.handle))])] };
}

async function main(): Promise<void> {
	const { values, positionals } = parseArgs({
		allowPositionals: true,
		options: {
			yes: { type: "boolean", default: false },
			env: { type: "string", default: ".env.prod" },
		},
	});
	const input = positionals[0];
	if (!input || positionals.length > 1) {
		fail(usage);
		return;
	}

	const envFile = values.env;
	let env: Record<string, string | undefined>;
	try {
		env = parseEnv(readFileSync(envFile, "utf8"));
	} catch {
		fail(
			`Can't read ${envFile}. Create it with the production DATABASE_URL and DATABASE_AUTH_TOKEN.`,
		);
		return;
	}
	const url = env.DATABASE_URL;
	if (!url) {
		fail(`DATABASE_URL is not set in ${envFile}.`);
		return;
	}

	const db = createClient({ url, authToken: env.DATABASE_AUTH_TOKEN || undefined });
	console.log(`Database: ${new URL(url).host} (from ${envFile})`);

	const { dids, handles } = await findTarget(db, input);
	if (dids.length === 0) {
		console.log(`Nothing stored for ${input}, and the handle doesn't resolve to an account.`);
		return;
	}

	const wrappeds = await db.execute({
		sql: `SELECT did, handle, year FROM wrapped WHERE did IN (${placeholders(dids)}) ORDER BY year`,
		args: dids,
	});
	const sessions = await db.execute({
		sql: `SELECT key FROM auth_session WHERE key IN (${placeholders(dids)})`,
		args: dids,
	});
	// Other people's Wrappeds list their crew by handle, so this account can appear in them.
	const mentions = await db.execute({
		sql: `SELECT COUNT(DISTINCT wrapped.did || '/' || wrapped.year) AS count
			FROM wrapped, json_each(wrapped.data, '$.connections') AS connection
			WHERE lower(json_extract(connection.value, '$.handle')) IN (${placeholders(handles)})
			AND wrapped.did NOT IN (${placeholders(dids)})`,
		args: [...handles.map((handle) => handle.toLowerCase()), ...dids] as InValue[],
	});

	if (wrappeds.rows.length === 0 && sessions.rows.length === 0) {
		console.log(`Nothing stored for ${dids.join(", ")}.`);
		db.close();
		return;
	}

	const names = handles.length ? ` (${handles.map((handle) => "@" + handle).join(", ")})` : "";
	console.log(`Account: ${dids.join(", ")}${names}`);
	console.log(
		`Wrappeds: ${wrappeds.rows.length}${wrappeds.rows.length ? " (" + wrappeds.rows.map((row) => `${text(row.year)} as @${text(row.handle)}`).join(", ") + ")" : ""}`,
	);
	console.log(`OAuth sessions: ${sessions.rows.length}`);
	console.log(
		`Appears in the crew of ${Number(mentions.rows[0]?.count ?? 0)} other Wrapped(s): not changed by this command.`,
	);

	if (!values.yes) {
		console.log(
			"\nDry run: nothing deleted. Run again with --yes to delete the Wrappeds and sessions above.",
		);
		db.close();
		return;
	}

	const results = await db.batch(
		[
			{ sql: `DELETE FROM wrapped WHERE did IN (${placeholders(dids)})`, args: dids },
			{ sql: `DELETE FROM auth_session WHERE key IN (${placeholders(dids)})`, args: dids },
		],
		"write",
	);
	console.log(
		`\nDeleted ${results[0]?.rowsAffected ?? 0} Wrapped(s) and ${results[1]?.rowsAffected ?? 0} session(s).`,
	);
	db.close();
}

await main();
