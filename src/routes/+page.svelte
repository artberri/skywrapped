<script lang="ts">
	import Logo from "#lib/components/2026/Logo.svelte";
	import Rings from "#lib/components/2026/Rings.svelte";
	import { themes } from "#lib/components/2026/themes.ts";
	import type { PageProps } from "./$types";

	let { form }: PageProps = $props();
	let hasStartedTyping = $state(false);
	let showError = $derived(Boolean(form?.error) && !hasStartedTyping);

	const title = "Sky Wrapped 2026 - Your year on Bluesky";
	const description =
		"Get your Bluesky Wrapped 2026! Discover your personalized year in review with top posts, favorite moments, and social stats from your Bluesky activity.";
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description}>
	<meta name="keywords" content="skywrapped, wrapped, bluesky, 2026">
	<meta itemprop="name" content={title}>
	<meta itemprop="description" content={description}>
	<meta itemprop="image" content="https://skywrapped.app/2026/og.png">
	<meta itemprop="keywords" content="skywrapped, wrapped, bluesky, 2026">
	<meta property="og:title" content={title}>
	<meta property="og:description" content={description}>
	<meta property="og:image" content="https://skywrapped.app/2026/og.png">
	<meta property="og:image:width" content="1200">
	<meta property="og:image:height" content="628">
</svelte:head>

<div class="home">
	<div class="sw26-bg" aria-hidden="true">
		<div class="phone">
			<Rings theme={themes.violet} y={39} sy={0.7} hole />
			<Rings theme={themes.violet} y={147} sy={0.4} opacity={0.8} />
		</div>
		<div class="desktop">
			<Rings theme={themes.violet} y={44} sy={0.6} hole />
		</div>
	</div>

	<main>
		<div class="centre">
			<!-- The dark band behind the title and the form, so they read on the rings. -->
			<div class="band" aria-hidden="true"></div>

			<div class="hero">
				<Logo size={52} name={false} class="mark" />
				<h1>Sky Wrapped 2026</h1>
				<p class="tagline">Your year on Bluesky, wrapped.</p>
			</div>

			<form method="POST">
				<div class="field">
					<label for="handle">Your Bluesky handle</label>
					<input
						id="handle"
						name="handle"
						type="text"
						placeholder="@username.bsky.social"
						autocomplete="username"
						autocapitalize="none"
						spellcheck="false"
						required
						aria-invalid={showError}
						aria-describedby={showError ? "handle-error" : undefined}
						oninput={() => (hasStartedTyping = true)}
					>
					{#if showError}
						<p id="handle-error" class="error" role="alert">{form?.error}</p>
					{/if}
				</div>
				<button type="submit">Let’s go</button>
			</form>

			<p class="credit">
				No kitties were harmed in the making of this website. Built by
				<a target="_blank" rel="noopener noreferrer" href="https://bsky.app/profile/albertovarela.net">@albertovarela.net</a>
			</p>
		</div>

		<p class="legal">
			<a href="/terms-of-service">Terms of Service</a> and <a href="/privacy-policy">Privacy Policy</a>
		</p>
	</main>
</div>

<style>
	.home {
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

	.desktop {
		display: none;
	}

	main {
		position: relative;
		z-index: 2;
		min-height: 100vh;
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: calc(56px + env(safe-area-inset-top)) 24px calc(24px + env(safe-area-inset-bottom));
		box-sizing: border-box;
	}

	.centre {
		position: relative;
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		flex: 1;
		/* 196px below the top padding on a 844px-tall phone, less on a shorter one. */
		margin-top: clamp(24px, calc(50dvh - 226px), 196px);
	}

	.band {
		position: absolute;
		left: -24px;
		right: -24px;
		top: -187px;
		height: 540px;
		z-index: -1;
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

	.hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 14px;
	}

	.hero :global(.mark svg) {
		width: 40px;
		height: 40px;
	}

	h1 {
		margin: 0;
		font-family: "Unbounded", "Arial Black", system-ui, sans-serif;
		font-weight: 800;
		/* "Sky Wrapped" stays on one line down to a 375px-wide phone. */
		font-size: min(40px, 10.2vw);
		letter-spacing: -0.03em;
		line-height: 1.04;
		color: #a99bff;
		text-align: center;
		filter: none;
	}

	.tagline {
		margin: 0;
		font-size: 18px;
		color: #d9d3e6;
		text-align: center;
	}

	form {
		margin-top: 64px;
		width: 100%;
		max-width: 342px;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 12px;
	}

	.field {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 8px;
		text-align: left;
	}

	label {
		font-size: 14px;
		font-weight: 700;
	}

	input {
		height: 52px;
		width: 100%;
		box-sizing: border-box;
		border-radius: 999px;
		border: 1px solid rgba(244, 241, 250, 0.32);
		background: rgba(14, 12, 22, 0.8);
		color: #f4f1fa;
		padding: 0 20px;
		font-size: 16px;
		font-weight: 500;
	}

	input::placeholder {
		color: #9790a8;
	}

	input:focus {
		outline: none;
		border-color: #a99bff;
		box-shadow: 0 0 0 3px rgba(169, 155, 255, 0.35);
	}

	input[aria-invalid="true"] {
		border-color: #ff8f80;
	}

	input[aria-invalid="true"]:focus {
		box-shadow: 0 0 0 3px rgba(255, 143, 128, 0.35);
	}

	.error {
		margin: 0;
		padding: 0 20px;
		font-size: 14px;
		font-weight: 600;
		color: #ff8f80;
	}

	button {
		height: 52px;
		padding: 0 28px;
		border: 0;
		border-radius: 999px;
		background: #f4f1fa;
		color: #0e0c16;
		font-size: 15px;
		font-weight: 700;
		white-space: nowrap;
		cursor: pointer;
		transition: background 0.2s;
	}

	button:hover {
		background: #ffffff;
	}

	button:focus-visible {
		outline: 3px solid #a99bff;
		outline-offset: 2px;
	}

	.credit,
	.legal {
		margin: 0;
		color: #c9c3d6;
		text-align: center;
	}

	.credit {
		font-size: 13px;
		/* On a phone the credit sits at the bottom, above the legal links. */
		margin-top: auto;
		padding-top: 32px;
	}

	.legal {
		margin-top: 10px;
		font-size: 12px;
	}

	a {
		color: #f4f1fa;
	}

	a:hover {
		color: #ffffff;
	}

	/* A short phone (375×667) keeps the form and the links on screen. */
	@media (max-height: 700px) {
		form {
			margin-top: 36px;
		}

		.credit {
			padding-top: 20px;
		}
	}

	@media (min-width: 768px) {
		.phone {
			display: none;
		}

		.desktop {
			display: block;
		}

		main {
			justify-content: center;
			padding: 40px 40px calc(64px + env(safe-area-inset-bottom));
		}

		.centre {
			flex: 0 0 auto;
			margin-top: 0;
		}

		.band {
			left: -40px;
			right: -40px;
			top: 50%;
			height: 1020px;
			margin-top: -510px;
		}

		.hero {
			gap: 18px;
		}

		.hero :global(.mark svg) {
			width: 52px;
			height: 52px;
		}

		h1 {
			font-size: clamp(40px, 5.3vw, 76px);
		}

		.tagline {
			font-size: 24px;
		}

		form {
			margin-top: 54px;
			max-width: 520px;
			flex-direction: row;
			align-items: flex-start;
		}

		/* Lines the button up with the input, below the label. */
		button {
			margin-top: 30px;
		}

		.credit {
			margin-top: 38px;
			padding-top: 0;
		}

		.legal {
			position: absolute;
			left: 0;
			right: 0;
			bottom: calc(24px + env(safe-area-inset-bottom));
			margin: 0;
		}
	}
</style>
