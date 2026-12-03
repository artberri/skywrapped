<script lang="ts">
	import type { Wrapped } from "#lib/server/domain/wrapped.ts";
	import Liquid from "../Liquid.svelte";
	import Slide from "../Slide.svelte";
	import { formatCount } from "../formatCount.ts";
	import { themes } from "../themes.ts";
	import { u } from "../units.ts";

	interface Props {
		wrapped: Wrapped;
	}

	let { wrapped }: Props = $props();
	const theme = themes.coral;
	const DAY = 24 * 60 * 60 * 1000;

	// Less to more: no activity, then up to 20%, 40%, 60% and above 60% of the busiest day.
	const levels = [
		"rgba(244, 241, 250, 0.09)",
		"rgba(255, 143, 128, 0.35)",
		"rgba(255, 143, 128, 0.55)",
		"rgba(255, 143, 128, 0.78)",
		theme.accent,
	];

	// The days of the year up to when the Wrapped was calculated: `byDay` is keyed by day of the
	// year, from 1, in the server's UTC.
	let yearDays = $derived.by(() => {
		const start = Date.UTC(wrapped.year, 0, 0);
		const end = Math.min(wrapped.createdAt, Date.UTC(wrapped.year, 11, 31));
		return Math.max(1, Math.floor((end - start) / DAY));
	});
	let byDay = $derived(wrapped.yearActivity.byDay);
	let activeDays = $derived(Object.keys(byDay).length);
	let busiest = $derived(Math.max(0, ...Object.values(byDay)));
	// Day after day, row by row, in a near-square grid; the rows carry no meaning.
	let columns = $derived(Math.ceil(Math.sqrt(yearDays)));
	let rows = $derived(Math.ceil(yearDays / columns));
	let cells = $derived(Array.from({ length: yearDays }, (_, index) => levels[level(byDay[index + 1] ?? 0)]));
	let message = $derived(messageFor((activeDays / yearDays) * 100));

	function level(count: number): number {
		if (count === 0 || busiest === 0) {
			return 0;
		}
		if (count <= busiest * 0.2) {
			return 1;
		}
		if (count <= busiest * 0.4) {
			return 2;
		}
		if (count <= busiest * 0.6) {
			return 3;
		}
		return 4;
	}

	function messageFor(rate: number): string {
		if (rate >= 80) {
			return "You were practically living here.";
		}
		if (rate >= 60) {
			return "Your consistency is inspiring.";
		}
		if (rate >= 40) {
			return "You kept the vibe alive.";
		}
		if (rate >= 20) {
			return "Quality over quantity.";
		}
		return "Every post counts.";
	}
</script>

<Slide>
	{#snippet background()}
		<Liquid {theme} left={u(120)} top={u(560)} size={u(520)} opacity={0.9} />
	{/snippet}

	<div class="by-day" style:padding-top={u(40)}>
		<p class="lead">You showed up</p>
		<p class="disp days" style:color={theme.accent} style:font-size={u(110)}>{formatCount(activeDays)}</p>
		<p class="lead">days out of {formatCount(yearDays)}</p>
		<p class="message" style:margin-top={u(10)}>{message}</p>
		<div class="calendar" style:margin-top={u(28)}>
			<div
				class="grid"
				style:--columns={columns}
				style:--rows={rows}
				role="img"
				aria-label="Activity calendar for {wrapped.year}: active on {activeDays} of {yearDays} days"
			>
				{#each cells as color, index (index)}
					<div class="cell" style:background={color}></div>
				{/each}
			</div>
			<div class="legend">
				<span>Less</span>
				{#each levels as color (color)}
					<div class="swatch" style:background={color}></div>
				{/each}
				<span>More</span>
			</div>
		</div>
	</div>
</Slide>

<style>
	.by-day {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}

	.lead {
		font-size: 18px;
		font-weight: 600;
	}

	.days {
		line-height: 1;
	}

	.message {
		font-size: 15px;
		color: #d9d3e6;
	}

	/* Fills the space under the text; the grid takes the largest square-ish size that fits it. */
	.calendar {
		flex: 1;
		min-height: 0;
		container-type: size;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
	}

	/* 30px: the legend and the gap above it; 20px: the grid's padding. */
	.grid {
		box-sizing: border-box;
		width: min(100cqw, calc((100cqh - 30px - 20px) * var(--columns) / var(--rows) + 20px));
		padding: 10px;
		border-radius: 14px;
		background: rgba(14, 12, 22, 0.72);
		display: grid;
		grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
		gap: 3px;
	}

	.cell {
		aspect-ratio: 1;
		border-radius: 2px;
	}

	.legend {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 12px;
		font-weight: 600;
		color: #aba4bd;
	}

	.swatch {
		width: 10px;
		height: 10px;
		border-radius: 2px;
	}
</style>
