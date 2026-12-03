/**
 * Deletes everything Sky Wrapped stores about one account, for a GDPR erasure request:
 * its Wrappeds (every year) and its OAuth session, and with --scrub-crew its entries in the crew
 * of other people's Wrappeds. Run from your machine against the database named in an env file:
 *
 *   pnpm run user:delete <handle-or-did>                     dry run against .env.prod
 *   pnpm run user:delete <handle-or-did> --scrub-crew        dry run, crew entries included
 *   pnpm run user:delete <handle-or-did> --scrub-crew --yes  delete
 *   pnpm run user:delete <handle-or-did> --env .env          against another env file
 *
 * How to run it: README.md, "Deleting a user's data".
 *
 * (Not --env-file: Node takes that flag for itself, even after the script name.)
 * The env file needs DATABASE_URL, and DATABASE_AUTH_TOKEN for Turso. Only that file is read,
 * never the shell's environment, so the target is always the one printed at the start.
 */
import { AtprotoHandleResolverNode } from "@atproto-labs/handle-resolver-node";
import { createClient, type Client, type InStatement, type InValue } from "@libsql/client";
import { readFileSync } from "node:fs";
import { parseArgs, parseEnv } from "node:util";

interface Target {
	dids: string[];
	handles: string[];
}

const usage = "Usage: pnpm run user:delete <handle-or-did> [--scrub-crew] [--yes] [--env <path>]";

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

/**
 * The DIDs to delete (the input itself, or the accounts stored under that handle, or failing that,
 * its live owner) and every handle they were stored under, which is how other Wrappeds name them.
 */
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
			"scrub-crew": { type: "boolean", default: false },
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
	const scrubCrew = values["scrub-crew"];

	const wrappeds = await db.execute({
		sql: `SELECT did, handle, year FROM wrapped WHERE did IN (${placeholders(dids)}) ORDER BY year`,
		args: dids,
	});
	const sessions = await db.execute({
		sql: `SELECT key FROM auth_session WHERE key IN (${placeholders(dids)})`,
		args: dids,
	});
	// Other people's Wrappeds list their crew by handle, so this account can appear in them.
	const lowerHandles = handles.map((handle) => handle.toLowerCase());
	// A crew entry is theirs by any handle they were stored under, or by their DID in its avatar URL,
	// which catches entries saved under an older handle.
	const byAvatar = dids.map(() => "instr(coalesce(json_extract(value, '$.avatar'), ''), ?) > 0");
	const isThem = `(lower(json_extract(value, '$.handle')) IN (${placeholders(lowerHandles)})${byAvatar.map((test) => " OR " + test).join("")})`;
	const isThemArgs = [...lowerHandles, ...dids.map((did) => `/${did}/`)];
	const others = `did NOT IN (${placeholders(dids)})`;
	const inCrew = `EXISTS (SELECT 1 FROM json_each(wrapped.data, '$.connections') WHERE ${isThem})`;
	const mentions = await db.execute({
		sql: `SELECT COUNT(*) AS count FROM wrapped WHERE ${others} AND ${inCrew}`,
		args: [...dids, ...isThemArgs] as InValue[],
	});
	const mentionCount = Number(mentions.rows[0]?.count ?? 0);

	if (wrappeds.rows.length === 0 && sessions.rows.length === 0 && mentionCount === 0) {
		console.log(`Nothing stored for ${input}.`);
		db.close();
		return;
	}

	const names = handles.length ? ` (${handles.map((handle) => "@" + handle).join(", ")})` : "";
	console.log(`Account: ${dids.join(", ") || "no DID found"}${names}`);
	console.log(
		`Wrappeds: ${wrappeds.rows.length}${wrappeds.rows.length ? " (" + wrappeds.rows.map((row) => `${text(row.year)} as @${text(row.handle)}`).join(", ") + ")" : ""}`,
	);
	console.log(`OAuth sessions: ${sessions.rows.length}`);
	console.log(
		`In the crew of other Wrappeds: ${mentionCount}${scrubCrew ? " (their entries will be removed)" : " (left as they are; add --scrub-crew to remove them)"}`,
	);

	if (!values.yes) {
		console.log("\nDry run: nothing changed. Run again with --yes to make the changes above.");
		db.close();
		return;
	}

	const statements: InStatement[] = [
		{ sql: `DELETE FROM wrapped WHERE did IN (${placeholders(dids)})`, args: dids },
		{ sql: `DELETE FROM auth_session WHERE key IN (${placeholders(dids)})`, args: dids },
	];
	if (scrubCrew) {
		// Rebuild each crew list without this account's entries, keeping the others in order.
		statements.push({
			sql: `UPDATE wrapped SET data = json_set(data, '$.connections', (
				SELECT json_group_array(json(value)) FROM json_each(wrapped.data, '$.connections') WHERE NOT (${isThem})
			)) WHERE ${others} AND ${inCrew}`,
			args: [...isThemArgs, ...dids, ...isThemArgs] as InValue[],
		});
	}
	// One transaction: either every change lands or none does.
	const results = await db.batch(statements, "write");
	const scrubbed = scrubCrew
		? `, and removed them from the crew of ${results[2]?.rowsAffected ?? 0} other Wrapped(s)`
		: "";
	console.log(
		`\nDeleted ${results[0]?.rowsAffected ?? 0} Wrapped(s) and ${results[1]?.rowsAffected ?? 0} session(s)${scrubbed}.`,
	);
	db.close();
}

await main();
