import { CURRENT_YEAR } from "#lib/server/constants.ts";
import { redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals }) => {
	const { agent, ctx } = locals;

	// Validate authentication - calculation will be handled by the API route
	try {
		if (!agent) {
			throw new Error("No agent found");
		}

		const actor = agent?.assertDid;
		if (!actor) {
			throw new Error("No agent found");
		}

		const handle = await ctx.resolver.resolveDidToHandle(actor);
		if (!handle) {
			throw new Error("Could not resolve handle");
		}

		return {
			handle,
			// The edition the Wrapped is built for, whose page the calculation ends on.
			year: CURRENT_YEAR,
		};
	} catch (err) {
		locals.ctx.logger.debug({ err }, "Error asserting did during calculate");
		redirect(302, "/");
	}
};
