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
	const theme = themes.blue;

	// The top hashtag is larger, unless it is long enough to break across lines at that size.
	const size = (hashtag: string, index: number) => (index === 0 && hashtag.length <= 12 ? 25 : 21);
</script>

<Slide>
	{#snippet background()}
		<Liquid {theme} left={u(-90)} top={u(-260)} size={u(580)} />
		<div class="sw26-fade" style:top={u(80)} style:height={u(240)}></div>
	{/snippet}

	<div class="hashtags">
		<h2 class="disp" style:font-size={u(34)} style:margin-top={u(70)}>Yes… hashtags.</h2>
		<ol style:gap={u(14)}>
			{#each wrapped.hashtags as hashtag, index (hashtag.hashtag)}
				<li>
					<span class="disp rank" style:font-size={u(18)}>{index + 1}</span>
					<span class="disp tag" style:color={theme.accent} style:font-size={u(size(hashtag.hashtag, index))}>
						#{hashtag.hashtag}
					</span>
					<span class="count">{formatCount(hashtag.count)} {hashtag.count === 1 ? "post" : "posts"}</span>
				</li>
			{/each}
		</ol>
		<p class="over" style:margin-top={u(26)}>Who says they’re over? Not you.</p>
	</div>
</Slide>

<style>
	.hashtags {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
	}

	ol {
		list-style: none;
		margin: auto 0 0;
		padding: 0;
		display: flex;
		flex-direction: column;
	}

	li {
		display: flex;
		align-items: baseline;
		gap: 14px;
	}

	.rank {
		width: 18px;
		flex-shrink: 0;
		color: #aba4bd;
	}

	.tag {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.count {
		flex-shrink: 0;
		font-size: 13px;
		font-weight: 600;
		color: #aba4bd;
	}

	.over {
		margin-bottom: 8px;
		font-size: 15px;
		color: #d9d3e6;
	}
</style>
