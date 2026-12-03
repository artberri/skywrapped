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
	const theme = themes.lime;

	// The slide is shown only when there is at least one language.
	let primary = $derived(wrapped.languages[0] ?? { code: "en", name: "English", percentage: 100 });
	// "100%" is a glyph wider than "83%"; both fit the slide's width.
	let percentageSize = $derived(primary.percentage >= 100 ? 84 : 108);
	let others = $derived(
		wrapped.languages.slice(1, 3).map((language, index) => ({
			...language,
			label: index === 0 ? "Also some" : "And a pinch of",
		})),
	);
</script>

<Slide>
	{#snippet background()}
		<Rings {theme} y={-7.1} sy={0.55} />
	{/snippet}

	<div class="languages">
		<div class="primary">
			<p class="lead">{others.length > 0 ? "You’re multilingual" : "You’re a language loyalist"}</p>
			<p class="disp percentage" style:color={theme.accent} style:font-size={u(percentageSize)}>{primary.percentage}%</p>
			<p class="lead">of your posts were in {primary.name}</p>
		</div>
		{#if others.length > 0}
			<dl class="others" style:margin-top={u(40)}>
				{#each others as language (language.code)}
					<div class="other">
						<dt class="lbl">{language.label}</dt>
						<dd class="disp" style:color={theme.accent} style:font-size={u(20)}>
							{language.name}
							{language.percentage}%
						</dd>
					</div>
				{/each}
			</dl>
		{/if}
	</div>
</Slide>

<style>
	.languages {
		flex: 1;
		display: flex;
		flex-direction: column;
		padding-bottom: 12px;
		min-height: 0;
	}

	.primary {
		margin-top: auto;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.lead {
		font-size: 18px;
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	.percentage {
		line-height: 1;
	}

	.others {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
		margin-bottom: 0;
	}

	.other {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}

	dd {
		overflow-wrap: anywhere;
	}
</style>
