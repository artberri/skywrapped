import OG from "#lib/components/2026/OG.svelte";
import { ImageResponse } from "@ethercorps/sveltekit-og";
import { GoogleFont, resolveFonts } from "@ethercorps/sveltekit-og/fonts";
import { error, type RequestHandler } from "@sveltejs/kit";
import { EDITION_YEAR } from "../../edition.ts";

const fonts = [
	new GoogleFont("Unbounded", { weight: 800 }),
	new GoogleFont("Figtree", { weight: 400 }),
	new GoogleFont("Figtree", { weight: 800 }),
];

export const GET: RequestHandler = async ({ locals, params }) => {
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

	return new ImageResponse(
		OG,
		{
			width: 1200,
			height: 628,
			debug: false,
			fonts: await resolveFonts(fonts),
		},
		{
			profile: {
				displayName: wrapped.displayName,
				handle: wrapped.handle,
			},
		},
	);
};
