<script lang="ts">
	import type { Wrapped } from "#lib/server/domain/wrapped.ts";
	import Rings from "../Rings.svelte";
	import Slide from "../Slide.svelte";
	import Stats from "../Stats.svelte";
	import { formatCount } from "../formatCount.ts";
	import { themes } from "../themes.ts";
	import { u } from "../units.ts";

	interface Props {
		wrapped: Wrapped;
	}

	let { wrapped }: Props = $props();
	const theme = themes.coral;

	let engagement = $derived(wrapped.engagement);
	let stats = $derived([
		{ label: "Replies", value: formatCount(engagement.replies) },
		{ label: "Reposts", value: formatCount(engagement.reposts) },
		{ label: "Bookmarks", value: formatCount(engagement.bookmarks) },
		{ label: "Quotes", value: formatCount(engagement.quotes) },
	]);
</script>

<Slide>
	{#snippet background()}
		<Rings {theme} y={112} sy={0.45} />
	{/snippet}

	<div class="engagement" style:padding-top={u(40)}>
		<p class="lead">Here’s the love you got</p>
		<p class="disp" style:color={theme.accent} style:font-size={u(68)} style:margin-top={u(8)}>
			{formatCount(engagement.likes)}
		</p>
		<p class="lead likes">{engagement.likes === 1 ? "like" : "likes"} received</p>
		<div style:margin-top={u(40)}>
			<Stats {stats} color={theme.accent} size={26} />
		</div>
	</div>
</Slide>

<style>
	.engagement {
		display: flex;
		flex-direction: column;
	}

	.lead {
		font-size: 18px;
		font-weight: 600;
	}

	.likes {
		margin-top: 4px;
	}
</style>
