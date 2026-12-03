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
	const theme = themes.lime;

	let activity = $derived(wrapped.yearActivity);
	let total = $derived(activity.posts + activity.replies + activity.reposts + activity.quotes);
	let stats = $derived([
		{ label: "Posts", value: formatCount(activity.posts) },
		{ label: "Replies", value: formatCount(activity.replies) },
		{ label: "Reposts", value: formatCount(activity.reposts) },
		{ label: "Quotes", value: formatCount(activity.quotes) },
		{ label: "Likes given", value: formatCount(activity.likes) },
		{ label: "Bookmarks", value: formatCount(activity.bookmarks) },
	]);
</script>

<Slide>
	{#snippet background()}
		<Rings {theme} y={107} sy={0.42} />
	{/snippet}

	<div class="activity" style:padding-top={u(24)}>
		<p class="lbl" style:font-size="15px">Your year in the sky</p>
		<h2 class="disp" style:color={theme.accent} style:font-size={u(54)} style:margin-top={u(10)}>
			{formatCount(total)}
		</h2>
		<p class="things">things you put out there</p>
		<div style:margin-top={u(36)}>
			<Stats {stats} color={theme.accent} size={28} />
		</div>
	</div>
</Slide>

<style>
	.activity {
		display: flex;
		flex-direction: column;
	}

	.things {
		margin-top: 6px;
		font-size: 18px;
		font-weight: 600;
	}
</style>
