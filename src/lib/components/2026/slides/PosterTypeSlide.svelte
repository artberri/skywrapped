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
	const theme = themes.blue;

	const personalities = {
		posts: { title: "Original Creator", description: "You love sharing your own thoughts." },
		replies: { title: "Conversationalist", description: "You thrive on connecting with others." },
		reposts: { title: "Curator", description: "You have an eye for great content." },
		quotes: { title: "Commentator", description: "You add your perspective to everything." },
	} as const;

	let activity = $derived(wrapped.yearActivity);
	let total = $derived(activity.posts + activity.replies + activity.reposts + activity.quotes);
	let rows = $derived(
		[
			{ type: "posts" as const, label: "Posts", value: activity.posts },
			{ type: "replies" as const, label: "Replies", value: activity.replies },
			{ type: "reposts" as const, label: "Reposts", value: activity.reposts },
			{ type: "quotes" as const, label: "Quotes", value: activity.quotes },
		]
			.map((row) => ({ ...row, percentage: total > 0 ? Math.round((row.value / total) * 100) : 0 }))
			.toSorted((a, b) => b.value - a.value),
	);
	let personality = $derived(personalities[rows[0]?.type ?? "posts"]);
	let article = $derived(/^[AEIOU]/.test(personality.title) ? "an" : "a");
</script>

<Slide>
	{#snippet background()}
		<Tunnel {theme} height={u(420)} opacity={0.75} />
		<div class="sw26-fade" style:top={u(180)} style:height={u(260)}></div>
	{/snippet}

	<div class="poster">
		<div class="who" style:padding-top={u(92)}>
			<p class="lead">You’re {article}</p>
			<h2 class="disp" style:color={theme.accent} style:font-size={u(25)}>{personality.title}</h2>
			<p class="description">{personality.description}</p>
		</div>
		<ul class="bars" style:gap={u(18)}>
			{#each rows as row, index (row.type)}
				{@const top = index === 0}
				<li class="bar">
					<div class="bar-label">
						<span class="name">{row.label} <span class="count">· {formatCount(row.value)}</span></span>
						<span class="disp" style:color={top ? theme.accent : "#f4f1fa"} style:font-size={u(top ? 22 : 18)}>
							{row.percentage}%
						</span>
					</div>
					<div class="track">
						<div
							class="fill"
							style:width="{row.percentage}%"
							style:background={top ? theme.accent : "rgba(244, 241, 250, 0.55)"}
						></div>
					</div>
				</li>
			{/each}
		</ul>
	</div>
</Slide>

<style>
	.poster {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
	}

	.who {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.lead {
		font-size: 18px;
		font-weight: 600;
	}

	.description {
		margin-top: 4px;
		font-size: 16px;
		color: #d9d3e6;
	}

	.bars {
		list-style: none;
		margin: auto 0 0;
		padding: 0 0 8px;
		display: flex;
		flex-direction: column;
	}

	.bar {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.bar-label {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}

	.name {
		font-size: 15px;
		font-weight: 700;
	}

	.count {
		font-weight: 500;
		color: #aba4bd;
	}

	.track,
	.fill {
		height: 8px;
		border-radius: 8px;
	}

	.track {
		background: rgba(244, 241, 250, 0.1);
	}
</style>
