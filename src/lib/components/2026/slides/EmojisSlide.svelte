<script lang="ts">
	import type { Wrapped } from "#lib/server/domain/wrapped.ts";
	import Slide from "../Slide.svelte";
	import Tunnel from "../Tunnel.svelte";
	import { formatCount } from "../formatCount.ts";
	import { themes } from "../themes.ts";
	import { u } from "../units.ts";

	interface Props {
		wrapped: Wrapped;
	}

	let { wrapped }: Props = $props();
	const theme = themes.violet;

	// The slide is shown only with three champions or more, so the first is always there.
	let champion = $derived(wrapped.emojis.champions[0]);
	let runnersUp = $derived(wrapped.emojis.champions.slice(1, 5));
</script>

<Slide>
	{#snippet background()}
		<Tunnel {theme} opacity={0.7} />
	{/snippet}

	<div class="emojis">
		<p class="lead">Your emoji champion</p>
		{#if champion}
			<div
				class="champion"
				style:width={u(176)}
				style:height={u(176)}
				style:font-size={u(96)}
				style:margin-top={u(12)}
			>
				{champion.emoji}
			</div>
			<p class="disp" style:color={theme.accent} style:font-size={u(48)} style:margin-top={u(8)}>
				×{formatCount(champion.count)}
			</p>
		{/if}
		<ol style:margin-top={u(26)}>
			{#each runnersUp as emoji, index (emoji.emoji)}
				<li style:padding-block={u(12)}>
					<span class="emoji" style:font-size={u(30)}>{emoji.emoji}</span>
					<span class="count">×{formatCount(emoji.count)}</span>
					<span class="rank">#{index + 2}</span>
				</li>
			{/each}
		</ol>
		<p class="total" style:margin-top={u(22)}>
			<strong>{formatCount(wrapped.emojis.total)}</strong>
			{wrapped.emojis.total === 1 ? "emoji" : "emojis"} used this year
		</p>
	</div>
</Slide>

<style>
	.emojis {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
	}

	.lead {
		font-size: 18px;
		font-weight: 600;
	}

	.champion {
		border-radius: 50%;
		background: #0e0c16;
		display: flex;
		align-items: center;
		justify-content: center;
		line-height: 1;
		box-shadow: 0 0 0 1px rgba(244, 241, 250, 0.12);
	}

	ol {
		list-style: none;
		padding: 0;
		width: 100%;
		display: flex;
		justify-content: center;
		gap: 8px;
	}

	li {
		width: calc((100% - 24px) / 4);
		background: rgba(14, 12, 22, 0.8);
		border-radius: 16px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
	}

	.emoji {
		line-height: 1;
	}

	.count {
		font-size: 14px;
		font-weight: 700;
	}

	.rank {
		font-size: 12px;
		font-weight: 600;
		color: #aba4bd;
	}

	.total {
		font-size: 15px;
		color: #d9d3e6;
	}

	.total strong {
		color: #f4f1fa;
	}
</style>
