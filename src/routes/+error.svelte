<script lang="ts">
	import { page } from "$app/state";
	import Liquid from "#lib/components/2026/Liquid.svelte";
	import Logo from "#lib/components/2026/Logo.svelte";
	import Rings from "#lib/components/2026/Rings.svelte";
	import { themes } from "#lib/components/2026/themes.ts";

	let notFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{notFound ? "Page not found" : "Something went wrong"} - Sky Wrapped</title>
</svelte:head>

<div class={["error-page", notFound ? "not-found" : "failed"]}>
	<div class="sw26-bg" aria-hidden="true">
		{#if notFound}
			<div class="phone">
				<Rings theme={themes.blue} y={-7} />
				<Rings theme={themes.blue} y={107} />
			</div>
			<div class="desktop">
				<Rings theme={themes.blue} y={50} sy={0.6} hole />
			</div>
		{:else}
			<Liquid theme={themes.coral} size="720px" left="calc(50% - 365px)" top="-230px" opacity={0.9} />
			<Liquid theme={themes.coral} size="560px" left="calc(50% - 135px)" bottom="-276px" opacity={0.7} />
		{/if}
	</div>
	<!-- The dark band behind the text, so it reads on the background. -->
	<div class="band" aria-hidden="true"></div>

	<a href="/" class="brand"><Logo size={24} textSize={14} /></a>

	<main>
		{#if notFound}
			<p class="status">404</p>
			<h1>Lost in the sky</h1>
			<p class="message">This page seems to have flown away. Let’s get you back on track.</p>
		{:else}
			<p class="status">{page.status || 500}</p>
			<h1>Something went wrong</h1>
			<p class="message">{page.error?.message || "An unexpected error occurred. Please try again."}</p>
		{/if}
		<a href="/" class="pill">Return to home</a>
	</main>
</div>

<style>
	.error-page {
		position: relative;
		min-height: 100vh;
		min-height: 100dvh;
		overflow: hidden;
		background: #0e0c16;
		color: #f4f1fa;
		/* app.css sets every element's font to this variable. */
		--font-sans: "Figtree", system-ui, -apple-system, sans-serif;
		-webkit-font-smoothing: antialiased;
	}

	.not-found {
		--accent: #7cc2ff;
	}

	.failed {
		--accent: #ff8f80;
	}

	.desktop {
		display: none;
	}

	.band {
		position: absolute;
		left: 0;
		right: 0;
		top: 50%;
		height: 520px;
		margin-top: -260px;
		z-index: 1;
		pointer-events: none;
		background: linear-gradient(
			to bottom,
			rgba(14, 12, 22, 0) 0%,
			rgba(14, 12, 22, 0.18) 8%,
			rgba(14, 12, 22, 0.45) 16%,
			rgba(14, 12, 22, 0.72) 24%,
			rgba(14, 12, 22, 0.88) 32%,
			rgba(14, 12, 22, 0.88) 68%,
			rgba(14, 12, 22, 0.72) 76%,
			rgba(14, 12, 22, 0.45) 84%,
			rgba(14, 12, 22, 0.18) 92%,
			rgba(14, 12, 22, 0) 100%
		);
	}

	.brand {
		position: absolute;
		top: calc(20px + env(safe-area-inset-top));
		left: 20px;
		z-index: 3;
		text-decoration: none;
	}

	main {
		position: relative;
		z-index: 2;
		min-height: 100vh;
		min-height: 100dvh;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 12px;
		padding: 72px 24px 24px;
		text-align: center;
	}

	p,
	h1 {
		margin: 0;
		color: inherit;
		filter: none;
	}

	.status,
	h1 {
		font-family: "Unbounded", "Arial Black", system-ui, sans-serif;
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1.04;
	}

	.status {
		font-size: 120px;
		line-height: 1;
		color: var(--accent);
	}

	h1 {
		font-size: 26px;
	}

	.message {
		max-width: 420px;
		font-size: 17px;
		color: #d9d3e6;
		text-wrap: pretty;
	}

	.pill {
		margin-top: 12px;
		height: 48px;
		padding: 0 22px;
		border-radius: 999px;
		background: #f4f1fa;
		color: #0e0c16;
		font-size: 15px;
		font-weight: 700;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		text-decoration: none;
		white-space: nowrap;
		transition: background 0.2s;
	}

	.pill:hover {
		background: #ffffff;
	}

	.pill:focus-visible,
	.brand:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 2px;
	}

	@media (min-width: 768px) {
		.phone {
			display: none;
		}

		.desktop {
			display: block;
		}

		.band {
			height: 640px;
			margin-top: -320px;
		}

		.brand {
			top: 28px;
			left: 32px;
		}

		.brand :global(svg) {
			width: 28px;
			height: 28px;
		}

		.brand :global(span) {
			font-size: 16px !important;
		}

		.status {
			font-size: 180px;
		}

		h1 {
			font-size: 40px;
		}
	}
</style>
