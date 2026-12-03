import { CURRENT_YEAR } from "#lib/server/constants.ts";
import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params, locals }) => {
	const { ctx } = locals;

	const { handle } = params;
	if (!handle) {
		ctx.logger.error("Handle is required");
		error(404, "Not Found");
	}

	const wrapped = await ctx.wrappedRepository.get(handle, CURRENT_YEAR);
	if (!wrapped) {
		ctx.logger.error(
			{ handle, year: CURRENT_YEAR },
			`Wrapped not found for handle ${handle} and year ${CURRENT_YEAR}`,
		);
		error(404, "Not Found");
	}

	return {
		wrapped,
	};
};
