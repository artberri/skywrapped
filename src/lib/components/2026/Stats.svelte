<script lang="ts">
	import { u } from "./units.ts";

	interface Props {
		stats: readonly { label: string; value: string }[];
		color: string;
		/** Font size of the numbers on the 390×844 design, in pixels. */
		size: number;
	}

	let { stats, color, size }: Props = $props();
</script>

<dl class="stats">
	{#each stats as stat (stat.label)}
		<div class="stat">
			<dt class="lbl">{stat.label}</dt>
			<dd class="disp" style:color style:font-size={u(size)}>{stat.value}</dd>
		</div>
	{/each}
</dl>

<style>
	.stats {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: calc(22 * var(--u)) 16px;
		margin: 0;
	}

	.stat {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}

	dd {
		overflow-wrap: anywhere;
	}
</style>
