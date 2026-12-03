<script lang="ts">
	import type { Snippet } from "svelte";
	import Rings from "./Rings.svelte";
	import { themes } from "./themes.ts";

	interface Props {
		title: string;
		subtitle: string;
		/** The document: a "last updated" line, then numbered `h2` sections with `p`, `ul` and `h3`. */
		children: Snippet;
	}

	let { title, subtitle, children }: Props = $props();
</script>

<div class="legal">
	<header>
		<!-- Still rings: a long page is read, not watched. -->
		<div class="sw26-still">
			<div class="sw26-bg" aria-hidden="true">
				<Rings theme={themes.violet} y={-17} sy={0.55} opacity={0.55} />
			</div>
		</div>
		<div class="sw26-fade header-fade"></div>
		<div class="intro">
			<a href="/" class="back" aria-label="Go back to Sky Wrapped">
				<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="m15 18-6-6 6-6" />
				</svg>
				<svg width="22" height="22" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
					<path d="M30 50C30 50 15 35 20 20C25 5 40 15 45 30L50 50" opacity="0.9" />
					<path d="M70 50C70 50 85 35 80 20C75 5 60 15 55 30L50 50" opacity="0.9" />
					<path d="M30 50C30 50 10 60 15 80C20 95 40 85 45 65L50 50" opacity="0.7" />
					<path d="M70 50C70 50 90 60 85 80C80 95 60 85 55 65L50 50" opacity="0.7" />
					<ellipse cx="50" cy="50" rx="3" ry="15" />
				</svg>
				Sky Wrapped
			</a>
			<h1>{title}</h1>
			<p class="subtitle">{subtitle}</p>
		</div>
	</header>

	<main>
		{@render children()}
	</main>

	<footer>
		<p><a href="/terms-of-service">Terms of Service</a> and <a href="/privacy-policy">Privacy Policy</a></p>
	</footer>
</div>

<style>
	.legal {
		min-height: 100vh;
		background: #0e0c16;
		color: #f4f1fa;
		/* app.css sets every element's font to this variable. */
		--font-sans: "Figtree", system-ui, -apple-system, sans-serif;
		-webkit-font-smoothing: antialiased;
	}

	header {
		position: relative;
		height: 22rem;
		overflow: hidden;
	}

	.header-fade {
		bottom: 0;
		height: 12rem;
	}

	/* The ground below the fade is the page's own, so the fade needs no solid tail. */
	.header-fade::after {
		display: none;
	}

	.intro {
		position: relative;
		z-index: 2;
		max-width: 46rem;
		margin: 0 auto;
		padding: 2rem 1.5rem 0;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.back {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		width: fit-content;
		min-height: 44px;
		font-size: 15px;
		font-weight: 700;
		text-decoration: none;
	}

	h1 {
		margin: 5rem 0 0;
		font-family: "Unbounded", "Arial Black", system-ui, sans-serif;
		font-weight: 800;
		font-size: clamp(2.25rem, 6vw, 3.75rem);
		letter-spacing: -0.03em;
		line-height: 1.04;
		color: #a99bff;
		filter: none;
	}

	.subtitle {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
		color: inherit;
	}

	main {
		max-width: 46rem;
		margin: 0 auto;
		padding: 1rem 1.5rem 4rem;
	}

	main :global(> * + *) {
		margin-top: 14px;
	}

	main :global(:is(p, li)) {
		margin-bottom: 0;
		font-size: 17px;
		line-height: 1.65;
		color: #dcd6e8;
	}

	main :global(.updated) {
		font-size: 14px;
		font-weight: 600;
		color: #aba4bd;
	}

	main :global(.updated strong) {
		font-weight: 600;
		color: inherit;
	}

	main :global(strong) {
		color: #f4f1fa;
		font-weight: 700;
	}

	main :global(h2) {
		margin: 2.5rem 0 0;
		display: flex;
		gap: 12px;
		align-items: baseline;
		font-family: "Unbounded", "Arial Black", system-ui, sans-serif;
		font-weight: 800;
		font-size: 20px;
		letter-spacing: -0.03em;
		line-height: 1.2;
		color: #f4f1fa;
		filter: none;
	}

	/* app.css gives every element the text font; the heading's spans keep its own. */
	main :global(h2 span) {
		font-family: inherit;
	}

	main :global(h2 .num) {
		color: #a99bff;
	}

	main :global(h3) {
		margin-top: 1.5rem;
		font-size: 17px;
		font-weight: 800;
		color: #f4f1fa;
		filter: none;
	}

	main :global(ul) {
		margin: 14px 0 0;
		padding-left: 22px;
		list-style: disc;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	a,
	main :global(a) {
		color: #f4f1fa;
	}

	a:hover,
	main :global(a:hover) {
		color: #ffffff;
	}

	footer {
		border-top: 1px solid rgba(244, 241, 250, 0.12);
		padding: 2rem 1.5rem 3rem;
	}

	footer p {
		margin: 0;
		font-size: 12px;
		color: #c9c3d6;
		text-align: center;
	}
</style>
