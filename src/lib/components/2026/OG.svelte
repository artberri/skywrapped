<script lang="ts">
	/*
	 * The 2026 share image (1200×628), rendered by Satori through @ethercorps/sveltekit-og, with every
	 * style inline. Satori has no blur, masks or repeating ring gradients, so the rings are a still
	 * frame of the canvas's rings (backgrounds.css, violet theme, centred, squashed to 0.75 high, with
	 * the hole) with the home page's dark band behind the text (top 84px, 460px high), screenshotted once
	 * in Chrome at 1200×628 with reduced motion and inlined as a data URL, so the server function reads
	 * no file at runtime.
	 */
	import rings from "./og-rings.jpg?inline";
	import { themes } from "./themes.ts";

	interface Props {
		/** The Wrapped's owner; without it, the image is the site's. */
		profile?: {
			displayName: string;
			handle: string;
		};
	}

	let { profile }: Props = $props();

	const { accent } = themes.violet;
	const name = $derived(profile?.displayName || profile?.handle);
</script>

<div style="display: flex; width: 100%; height: 100%; position: relative; background: #0E0C16; color: #F4F1FA; font-family: Figtree;">
	<img src={rings} alt="" width="1200" height="628" style="position: absolute; left: 0; top: 0; width: 1200px; height: 628px;" />

	<div style="position: absolute; left: 0; top: 0; width: 1200px; height: 628px; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 0 60px;">
		<svg width="56" height="56" viewBox="0 0 100 100" fill="#F4F1FA">
			<path d="M30 50C30 50 15 35 20 20C25 5 40 15 45 30L50 50" opacity="0.9" />
			<path d="M70 50C70 50 85 35 80 20C75 5 60 15 55 30L50 50" opacity="0.9" />
			<path d="M30 50C30 50 10 60 15 80C20 95 40 85 45 65L50 50" opacity="0.7" />
			<path d="M70 50C70 50 90 60 85 80C80 95 60 85 55 65L50 50" opacity="0.7" />
			<ellipse cx="50" cy="50" rx="3" ry="15" />
		</svg>
		<div style="display: flex; margin-top: 14px; font-family: Unbounded; font-weight: 800; font-size: 84px; letter-spacing: -2.5px; line-height: 1.04; color: {accent};">
			Sky Wrapped 2026
		</div>
		{#if profile && name}
			<div style="display: flex; max-width: 1080px; margin-top: 14px; font-size: 30px; color: #D9D3E6; white-space: nowrap;">
				<span style="flex-shrink: 0; margin-right: 8px;">Check out</span>
				<span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{name}</span>
				<span style="flex-shrink: 0;">’s year on Bluesky</span>
			</div>
			<div style="display: flex; max-width: 1080px; margin-top: 14px; font-size: 22px; font-weight: 800;">
				<span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">@{profile.handle}</span>
			</div>
		{:else}
			<div style="display: flex; margin-top: 14px; font-size: 30px; color: #D9D3E6;">Your year on Bluesky, wrapped.</div>
		{/if}
	</div>
</div>
