<script lang="ts">
	import type { Wrapped } from "#lib/server/domain/wrapped.ts";
	import Rings from "../Rings.svelte";
	import Slide from "../Slide.svelte";
	import { themes } from "../themes.ts";
	import { u } from "../units.ts";

	interface Props {
		wrapped: Wrapped;
	}

	let { wrapped }: Props = $props();
	const theme = themes.violet;
</script>

<Slide>
	{#snippet background()}
		<Rings {theme} y={0} />
		<Rings {theme} y={100} />
	{/snippet}

	<div class="intro" style:gap={u(16)}>
		<p class="lbl who">
			{wrapped.displayName ? `${wrapped.displayName} · ` : ""}@{wrapped.handle}
		</p>
		<h1 class="disp" style:color={theme.accent} style:font-size={u(44)}>
			Your {wrapped.year} on Bluesky
		</h1>
		<p class="tagline">Let’s look back together.</p>
	</div>
</Slide>

<style>
	.intro {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
	}

	.who {
		max-width: 100%;
		font-size: 15px;
		color: #d9d3e6;
		overflow-wrap: anywhere;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
	}

	h1 {
		text-wrap: balance;
	}

	.tagline {
		font-size: 17px;
		color: #d9d3e6;
	}
</style>
