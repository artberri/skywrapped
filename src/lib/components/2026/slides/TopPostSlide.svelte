<script lang="ts">
	import type { Wrapped } from "#lib/server/domain/wrapped.ts";
	import Liquid from "../Liquid.svelte";
	import Slide from "../Slide.svelte";
	import { formatCount } from "../formatCount.ts";
	import { initials } from "../initials.ts";
	import { themes } from "../themes.ts";
	import { u } from "../units.ts";

	interface Props {
		wrapped: Wrapped;
	}

	let { wrapped }: Props = $props();
	const theme = themes.lime;

	let topPost = $derived(wrapped.topPost);
	// The post's text, split so its URLs show as links (the same URLs linkifyText finds in 2025).
	let parts = $derived(
		(topPost?.text ?? "")
			.split(/(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/gi)
			// split puts the URLs it matched at the odd indices.
			.map((part, index) => ({
				text: part,
				href: index % 2 === 1 ? (/^https?:/i.test(part) ? part : `https://${part}`) : undefined,
			}))
			.filter((part) => part.text !== ""),
	);
</script>

<Slide>
	{#snippet background()}
		<Liquid {theme} left={u(-160)} top={u(-200)} size={u(700)} />
		<div class="sw26-fade" style:top={u(160)} style:height={u(280)}></div>
	{/snippet}

	{#if topPost}
		<div class="top-post">
			<h2 class="disp" style:font-size={u(30)} style:margin-top={u(36)}>Your top post</h2>
			<article style:padding={u(20)} style:gap={u(16)}>
				<div class="author">
					<div class="avatar" aria-hidden="true">{initials(wrapped.displayName || wrapped.handle)}</div>
					<div class="names">
						{#if wrapped.displayName}
							<span class="name">{wrapped.displayName}</span>
						{/if}
						<span class="handle">@{wrapped.handle}</span>
					</div>
				</div>
				{#if topPost.image}
					<img
						src={topPost.image.url}
						alt={topPost.image.alt}
						style:max-height={u(200)}
						style:aspect-ratio={topPost.image.aspectRatio
							? `${topPost.image.aspectRatio.width} / ${topPost.image.aspectRatio.height}`
							: undefined}
					/>
				{/if}
				{#if parts.length > 0}
					<p class={["text", topPost.image && "short"]} style:font-size={u(21)}>
						{#each parts as part, index (index)}
							{#if part.href}
								<a href={part.href} target="_blank" rel="noopener noreferrer">{part.text}</a>
							{:else}
								{part.text}
							{/if}
						{/each}
					</p>
				{/if}
				<div class="counts">
					<span class="count" style:color={theme.accent} aria-label="{formatCount(topPost.likes)} likes">
						<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
							<path
								d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
							/>
						</svg>
						<span class="disp">{formatCount(topPost.likes)}</span>
					</span>
					<span class="count" style:color={theme.accent} aria-label="{formatCount(topPost.reposts)} reposts">
						<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
							<path d="m2 9 3-3 3 3" /><path d="M13 18H7a2 2 0 0 1-2-2V6" /><path d="m22 15-3 3-3-3" /><path
								d="M11 6h6a2 2 0 0 1 2 2v10"
							/>
						</svg>
						<span class="disp">{formatCount(topPost.reposts)}</span>
					</span>
					<a class="view" href={topPost.link} target="_blank" rel="noopener noreferrer">
						View
						<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
							<path d="M15 3h6v6" /><path d="M10 14 21 3" /><path
								d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
							/>
						</svg>
					</a>
				</div>
			</article>
			<p class="resonated" style:margin-top={u(18)}>This post resonated with your community.</p>
		</div>
	{/if}
</Slide>

<style>
	.top-post {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
	}

	article {
		margin-top: auto;
		min-height: 0;
		background: rgba(14, 12, 22, 0.86);
		border: 1px solid rgba(244, 241, 250, 0.12);
		border-radius: 22px;
		display: flex;
		flex-direction: column;
	}

	.author {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.avatar {
		width: 40px;
		height: 40px;
		border-radius: 50%;
		background: linear-gradient(140deg, #ffd36e, #ff6b5a);
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: "Unbounded", system-ui, sans-serif;
		font-weight: 700;
		font-size: 14px;
		color: #0e0c16;
		flex-shrink: 0;
	}

	.names {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.name,
	.handle {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.name {
		font-size: 15px;
		font-weight: 700;
	}

	.handle {
		font-size: 13px;
		color: #aba4bd;
	}

	img {
		display: block;
		width: 100%;
		min-height: 0;
		object-fit: cover;
		border-radius: 14px;
	}

	.text {
		font-weight: 600;
		line-height: 1.3;
		text-wrap: pretty;
		overflow-wrap: anywhere;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 7;
		line-clamp: 7;
		overflow: hidden;
	}

	.text.short {
		-webkit-line-clamp: 3;
		line-clamp: 3;
	}

	.text a {
		pointer-events: auto;
		text-decoration: underline;
	}

	.counts {
		display: flex;
		align-items: center;
		gap: 22px;
	}

	.count {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.count .disp {
		font-size: 20px;
	}

	.view {
		margin-left: auto;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		font-size: 14px;
		font-weight: 700;
		color: #f4f1fa;
		pointer-events: auto;
	}

	svg {
		flex-shrink: 0;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.resonated {
		margin-bottom: 8px;
		font-size: 15px;
		color: #d9d3e6;
	}
</style>
