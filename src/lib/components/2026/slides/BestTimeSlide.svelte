<script lang="ts">
	import type { Wrapped } from "#lib/server/domain/wrapped.ts";
	import Rings from "../Rings.svelte";
	import Slide from "../Slide.svelte";
	import { formatCount } from "../formatCount.ts";
	import { themes } from "../themes.ts";
	import { u } from "../units.ts";

	interface Props {
		wrapped: Wrapped;
	}

	let { wrapped }: Props = $props();
	const theme = themes.violet;

	const days = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"] as const;

	let day = $derived(days[wrapped.bestTime.mostActiveDay] ?? days[0]);
	// The peak hour is 0–23; shown on a 12-hour clock: 0 is 12 AM, 12 is 12 PM.
	let hour = $derived(wrapped.bestTime.peakPostingHour);
	let time = $derived(`${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`);
	// "12 PM" is a glyph wider than "2 PM"; both fit the slide's width.
	let timeSize = $derived(hour % 12 === 0 || hour % 12 >= 10 ? 88 : 112);
	let average = $derived(wrapped.bestTime.averagePostsPerDay);
</script>

<Slide>
	{#snippet background()}
		<Rings {theme} y={-7.1} />
		<Rings {theme} y={107.1} />
	{/snippet}

	<div class="best">
		<p class="lead">You were loudest on</p>
		<p class="disp" style:color={theme.accent} style:font-size={u(40)}>{day}</p>
		<p class="lead" style:margin-top={u(14)}>around</p>
		<p class="disp time" style:color={theme.accent} style:font-size={u(timeSize)}>{time}</p>
		<p class="rhythm" style:margin-top={u(18)}>
			{formatCount(average)}
			{average === 1 ? "post" : "posts"} a day, on average. A rhythm that suits you.
		</p>
	</div>
</Slide>

<style>
	.best {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 4px;
		text-align: center;
	}

	.lead {
		font-size: 18px;
		font-weight: 600;
	}

	.time {
		line-height: 1;
		white-space: nowrap;
	}

	.rhythm {
		font-size: 15px;
		color: #d9d3e6;
		text-wrap: balance;
	}
</style>
