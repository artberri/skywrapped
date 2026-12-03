<script lang="ts">
	import { page } from "$app/state";
	import type { Wrapped } from "#lib/server/domain/wrapped.ts";
	import Liquid from "../Liquid.svelte";
	import Rings from "../Rings.svelte";
	import Slide from "../Slide.svelte";
	import { formatCount } from "../formatCount.ts";
	import { initials } from "../initials.ts";
	import { themes } from "../themes.ts";
	import { u } from "../units.ts";

	interface Props {
		wrapped: Wrapped;
	}

	let { wrapped }: Props = $props();
	const theme = themes.violet;

	let crew = $derived(wrapped.connections.slice(0, 5));
	let hashtags = $derived(wrapped.hashtags.slice(0, 5));
	let activeDays = $derived(Object.keys(wrapped.yearActivity.byDay).length);
	let url = $derived(new URL(`/2026/${wrapped.handle}`, page.url.origin).href);

	let copyLabel = $state("Copy link");
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	function shareOnBluesky() {
		const mentions = wrapped.connections
			.slice(0, 3)
			.map((person) => `@${person.handle}`)
			.join(", ");
		const text = mentions
			? `My #BlueskyWrapped just dropped 🦋 Top interactions this year: ${mentions} ${url}`
			: `My #BlueskyWrapped just dropped 🦋 ${url}`;
		window.open(`https://bsky.app/intent/compose?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
	}

	async function copyLink() {
		try {
			await navigator.clipboard.writeText(url);
			copyLabel = "Link copied";
		} catch {
			copyLabel = "Couldn’t copy";
		}
		clearTimeout(copyTimer);
		copyTimer = setTimeout(() => (copyLabel = "Copy link"), 2000);
	}
</script>

<Slide full>
	{#snippet background()}
		<Rings {theme} y={-7} opacity={0.6} />
		<Rings {theme} y={117} opacity={0.6} />
	{/snippet}

	<div class="outro" style:gap={u(14)}>
		<h2 class="disp" style:font-size={u(22)}>Thanks for flying with us</h2>

		<div class="summary-card">
			<div class="header">
				<div class="sw26-bg" aria-hidden="true">
					<Liquid {theme} left={u(-110)} top={u(-180)} size={u(560)} />
					<div class="header-fade" style:height={u(90)}></div>
				</div>
				<div class="avatar" aria-hidden="true">
					{initials(wrapped.displayName || wrapped.handle)}
				</div>
			</div>

			<div class="summary" style:gap={u(16)}>
				{#if crew.length > 0 || hashtags.length > 0}
					<div class="lists">
						{#if crew.length > 0}
							<div class="list">
								<p class="lbl small">Top crew</p>
								{#each crew as person, index (person.handle)}
									<span style:color={theme.accent}>{index + 1} {person.displayName || person.handle}</span>
								{/each}
							</div>
						{/if}
						{#if hashtags.length > 0}
							<div class="list">
								<p class="lbl small">Top hashtags</p>
								{#each hashtags as hashtag, index (hashtag.hashtag)}
									<span style:color={theme.accent}>{index + 1} #{hashtag.hashtag}</span>
								{/each}
							</div>
						{/if}
					</div>
				{/if}
				<dl class="lists">
					<div class="stat">
						<dt class="lbl">Likes received</dt>
						<dd class="disp" style:color={theme.accent} style:font-size={u(22)}>
							{formatCount(wrapped.engagement.likes)}
						</dd>
					</div>
					<div class="stat">
						<dt class="lbl">Active days</dt>
						<dd class="disp" style:color={theme.accent} style:font-size={u(22)}>{formatCount(activeDays)}</dd>
					</div>
				</dl>
				<div class="brand" style:color={theme.accent}>
					<svg width="26" height="26" viewBox="0 0 100 100" aria-hidden="true">
						<path d="M30 50C30 50 15 35 20 20C25 5 40 15 45 30L50 50" fill="currentColor" opacity="0.9" />
						<path d="M70 50C70 50 85 35 80 20C75 5 60 15 55 30L50 50" fill="currentColor" opacity="0.9" />
						<path d="M30 50C30 50 10 60 15 80C20 95 40 85 45 65L50 50" fill="currentColor" opacity="0.7" />
						<path d="M70 50C70 50 90 60 85 80C80 95 60 85 55 65L50 50" fill="currentColor" opacity="0.7" />
						<ellipse cx="50" cy="50" rx="3" ry="15" fill="currentColor" />
					</svg>
					<span>SKYWRAPPED.APP</span>
				</div>
			</div>
		</div>

		<div class="actions" data-ui-overlay>
			<button class="pill" onclick={shareOnBluesky}>
				<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
					<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><path d="m16 6-4-4-4 4" /><path d="M12 2v13" />
				</svg>
				Share on Bluesky
			</button>
			<div class="pair">
				<button class="pill ghost" onclick={copyLink}>
					<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
						<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path
							d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
						/>
					</svg>
					{copyLabel}
				</button>
				<a class="pill ghost" href="/">
					<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
						<circle cx="12" cy="12" r="10" /><path d="M8 12h8" /><path d="M12 8v8" />
					</svg>
					Make yours
				</a>
			</div>
		</div>
	</div>
</Slide>

<style>
	.outro {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	h2 {
		text-align: center;
		text-wrap: balance;
	}

	/* Not .card: app.css styles that class globally. */
	.summary-card {
		position: relative;
		width: 100%;
		max-width: 342px;
		flex-shrink: 0;
		border-radius: 22px;
		overflow: hidden;
		background: #17141f;
		border: 1px solid rgba(244, 241, 250, 0.08);
	}

	/* The header's height on the 390×844 design. */
	.outro {
		--header: 200;
	}

	.header {
		position: relative;
		overflow: hidden;
		height: calc(var(--header) * var(--u));
	}

	.header-fade {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		background: linear-gradient(to bottom, rgba(23, 20, 31, 0), #17141f);
	}

	.avatar {
		top: calc(var(--header) * 0.13 * var(--u));
		width: calc(var(--header) * 0.7 * var(--u));
		height: calc(var(--header) * 0.7 * var(--u));
		font-size: calc(var(--header) * 0.23 * var(--u));
		position: absolute;
		left: 50%;
		translate: -50% 0;
		border-radius: 50%;
		background: linear-gradient(140deg, #ffd36e, #ff6b5a);
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: "Unbounded", system-ui, sans-serif;
		font-weight: 700;
		color: #0e0c16;
	}

	.summary {
		padding: 8px 20px 18px;
		display: flex;
		flex-direction: column;
	}

	.lists {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
		margin: 0;
	}

	.list,
	.stat {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}

	.list span {
		font-size: 14px;
		font-weight: 700;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.lbl.small {
		font-size: 12px;
	}

	.brand {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-top: 2px;
	}

	.brand svg {
		flex-shrink: 0;
	}

	.brand span {
		font-family: "Unbounded", system-ui, sans-serif;
		font-weight: 700;
		font-size: 13px;
	}

	.actions {
		width: 100%;
		margin-top: auto;
		display: flex;
		flex-direction: column;
		gap: 10px;
		pointer-events: auto;
	}

	.pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}

	.pill {
		height: 48px;
		padding: 0 16px;
		border-radius: 999px;
		border: 0;
		background: #f4f1fa;
		color: #0e0c16;
		font: 700 15px "Figtree", system-ui, sans-serif;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		cursor: pointer;
		text-decoration: none;
		white-space: nowrap;
	}

	.pill.ghost {
		background: rgba(14, 12, 22, 0.6);
		color: #f4f1fa;
		border: 1px solid rgba(244, 241, 250, 0.28);
	}

	.pill:focus-visible {
		outline: 2px solid #a99bff;
		outline-offset: 2px;
	}

	.pill svg {
		flex-shrink: 0;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* A short slide: a lower header and tighter buttons, so the buttons stay on the slide. */
	@container (max-height: 760px) {
		.outro {
			--header: 100;
		}

		.summary {
			padding-bottom: 12px;
		}

		.pill {
			height: 44px;
		}

		.actions,
		.pair {
			gap: 8px;
		}
	}
</style>
