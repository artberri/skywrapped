<script lang="ts">
	import type { Snippet } from "svelte";

	interface Props {
		/** The slide's moving background: Rings, Liquid or Tunnel. */
		background: Snippet;
		children: Snippet;
		/** Reaches down to the bottom of the slide, for the last slide, which has no bottom bar. */
		full?: boolean;
	}

	let { background, children, full = false }: Props = $props();
</script>

<div class="sw26-bg" aria-hidden="true">
	{@render background()}
</div>
<div class={["content", full && "full"]}>
	{@render children()}
</div>

<style>
	/* Between the progress bar and the bottom bar of the slide page. */
	.content {
		position: absolute;
		left: 0;
		right: 0;
		top: calc(100px + env(safe-area-inset-top));
		bottom: calc(92px + env(safe-area-inset-bottom));
		z-index: 2;
		padding: 0 24px;
		display: flex;
		flex-direction: column;
		/* Taps go through to the page's tap zones; links opt back in. */
		pointer-events: none;
	}

	.content.full {
		top: calc(92px + env(safe-area-inset-top));
		bottom: calc(20px + env(safe-area-inset-bottom));
	}

	.content :global(:is(p, h1, h2, dt, dd)) {
		margin: 0;
		color: inherit;
	}

	.content :global(.disp) {
		font-family: "Unbounded", "Arial Black", system-ui, sans-serif;
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1.04;
		filter: none;
	}

	.content :global(.lbl) {
		font-size: 13px;
		font-weight: 600;
		color: #aba4bd;
		letter-spacing: 0.01em;
	}
</style>
