import { error } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { EDITION_YEAR } from "../edition.ts";

export const load: PageServerLoad = async ({ params, locals }) => {
	const { ctx } = locals;

	const { handle } = params;
	if (!handle) {
		ctx.logger.error("Handle is required");
		error(404, "Not Found");
	}

	const wrapped = await ctx.wrappedRepository.get(handle, EDITION_YEAR);
	if (!wrapped) {
		ctx.logger.error(
			{ handle, year: EDITION_YEAR },
			`Wrapped not found for handle ${handle} and year ${EDITION_YEAR}`,
		);
		error(404, "Not Found");
	}

	return {
		wrapped,
	};
};
