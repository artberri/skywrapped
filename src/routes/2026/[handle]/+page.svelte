<script lang="ts">
	import { page } from "$app/state";
	import Logo from "#lib/components/2026/Logo.svelte";
	import Rings from "#lib/components/2026/Rings.svelte";
	import { captureSlide, downloadSlide, imageFile, saveImage } from "#lib/components/2026/downloadSlide.ts";
	import ActivityByDaySlide from "#lib/components/2026/slides/ActivityByDaySlide.svelte";
	import ActivitySlide from "#lib/components/2026/slides/ActivitySlide.svelte";
	import BestTimeSlide from "#lib/components/2026/slides/BestTimeSlide.svelte";
	import CrewSlide from "#lib/components/2026/slides/CrewSlide.svelte";
	import EmojisSlide from "#lib/components/2026/slides/EmojisSlide.svelte";
	import EngagementSlide from "#lib/components/2026/slides/EngagementSlide.svelte";
	import HashtagsSlide from "#lib/components/2026/slides/HashtagsSlide.svelte";
	import IntroSlide from "#lib/components/2026/slides/IntroSlide.svelte";
	import LanguagesSlide from "#lib/components/2026/slides/LanguagesSlide.svelte";
	import OutroSlide from "#lib/components/2026/slides/OutroSlide.svelte";
	import PosterTypeSlide from "#lib/components/2026/slides/PosterTypeSlide.svelte";
	import ProfileSlide from "#lib/components/2026/slides/ProfileSlide.svelte";
	import TopPostSlide from "#lib/components/2026/slides/TopPostSlide.svelte";
	import { themes } from "#lib/components/2026/themes.ts";
	import type { Attachment } from "svelte/attachments";
	import type { PageProps } from "./$types";

	let { data }: PageProps = $props();
	let wrapped = $derived(data.wrapped);

	// A year with no posts, replies, reposts or quotes has no poster type, best time or days to show.
	let hasActivity = $derived(
		wrapped.yearActivity.posts + wrapped.yearActivity.replies + wrapped.yearActivity.reposts + wrapped.yearActivity.quotes > 0,
	);
	let allSlides = $derived([
		{ type: "intro", component: IntroSlide, show: true },
		{ type: "profile", component: ProfileSlide, show: true },
		{ type: "activity", component: ActivitySlide, show: true },
		{ type: "poster-type", component: PosterTypeSlide, show: hasActivity },
		{ type: "best-time", component: BestTimeSlide, show: hasActivity },
		{ type: "activity-by-day", component: ActivityByDaySlide, show: hasActivity },
		{ type: "languages", component: LanguagesSlide, show: wrapped.languages.length > 0 },
		{ type: "hashtags", component: HashtagsSlide, show: wrapped.hashtags.length > 0 },
		{ type: "emojis", component: EmojisSlide, show: wrapped.emojis.champions.length >= 3 },
		{ type: "engagement", component: EngagementSlide, show: true },
		{ type: "top-post", component: TopPostSlide, show: wrapped.topPost !== undefined },
		{ type: "crew", component: CrewSlide, show: wrapped.connections.length > 0 },
		{ type: "outro", component: OutroSlide, show: true },
	]);
	let slides = $derived(allSlides.filter((slide) => slide.show));

	let current = $state(0);
	let currentSlide = $derived(slides[current]);
	let isFirst = $derived(current === 0);
	let isLast = $derived(current === slides.length - 1);

	let slideElement: HTMLElement | undefined;
	let downloading = $state(false);
	let sharing = $state(false);
	// What the share button says for a moment after it saved the image and copied the link.
	let shareLabel = $state("");
	let shareLabelTimer: ReturnType<typeof setTimeout> | undefined;
	// While an image of the slide is made the slide stays put, so the image and its name match.
	let busy = $derived(downloading || sharing);
	// A short message for a download or copy that failed, shown above the bottom bar.
	let notice = $state("");
	let noticeTimer: ReturnType<typeof setTimeout> | undefined;

	const title = $derived(`${wrapped.displayName || wrapped.handle}'s year on Bluesky - Sky Wrapped`);
	const description = $derived(
		`${wrapped.displayName || wrapped.handle}'s year on Bluesky. You can also get your own Bluesky Wrapped! Discover your personalized year in review with top posts, favorite moments, and social stats from your Bluesky activity.`,
	);

	function next() {
		if (!busy && current < slides.length - 1) {
			goTo(current + 1);
		}
	}

	function prev() {
		if (!busy && current > 0) {
			goTo(current - 1);
		}
	}

	function goTo(index: number) {
		current = index;
		clearTimeout(shareLabelTimer);
		shareLabel = "";
	}

	function onKeyDown(event: KeyboardEvent) {
		if (event.altKey || event.ctrlKey || event.metaKey) {
			return;
		}
		if (event.key === "ArrowRight") {
			next();
		} else if (event.key === "ArrowLeft") {
			prev();
		}
	}

	// A horizontal swipe moves between slides; a vertical one is left to the browser.
	const swipe: Attachment<HTMLElement> = (node) => {
		let startX = 0;
		let startY = 0;
		const onStart = (event: TouchEvent) => {
			startX = event.touches[0]?.clientX ?? 0;
			startY = event.touches[0]?.clientY ?? 0;
		};
		const onEnd = (event: TouchEvent) => {
			const touch = event.changedTouches[0];
			if (!touch) {
				return;
			}
			const dx = touch.clientX - startX;
			const dy = touch.clientY - startY;
			if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
				if (dx < 0) {
					next();
				} else {
					prev();
				}
			}
		};
		node.addEventListener("touchstart", onStart, { passive: true });
		node.addEventListener("touchend", onEnd, { passive: true });
		return () => {
			node.removeEventListener("touchstart", onStart);
			node.removeEventListener("touchend", onEnd);
		};
	};

	// Keeps the slide element for the download.
	const keepSlide: Attachment<HTMLElement> = (node) => {
		slideElement = node;
		return () => {
			slideElement = undefined;
		};
	};

	async function download() {
		if (!slideElement || busy) {
			return;
		}
		downloading = true;
		try {
			await downloadSlide(slideElement, filename());
		} catch (error) {
			console.error("Could not save the slide as an image", error);
			showNotice("Couldn't save the image");
		} finally {
			downloading = false;
		}
	}

	function filename(): string {
		return `${wrapped.handle}-${currentSlide?.type ?? "slide"}-${wrapped.year}`;
	}

	// Shares the slide's image with the link where the browser can share files; elsewhere saves the
	// image and copies the link.
	async function share() {
		if (!slideElement || busy) {
			return;
		}
		sharing = true;
		const name = filename();
		const url = new URL(`/2026/${wrapped.handle}`, page.url.origin).href;
		// Decided before the image is made, while the tap still counts: Safari lets a page write to
		// the clipboard only then, so a browser that can't share files gets the link copied right away.
		const canShareFiles = navigator.canShare?.({ files: [new File([], `${name}.png`, { type: "image/png" })] }) ?? false;
		const copying = canShareFiles ? undefined : copyLink(url);
		try {
			let image: string;
			let file: File;
			try {
				image = await captureSlide(slideElement);
				file = await imageFile(image, name);
			} catch (error) {
				console.error("Could not make an image of the slide", error);
				showNotice("Couldn't make the image");
				return;
			}
			if (canShareFiles) {
				try {
					await navigator.share({ files: [file], title, url });
					return;
				} catch (error) {
					if (error instanceof DOMException && error.name === "AbortError") {
						// The person closed the share sheet.
						return;
					}
					// The share sheet refused, for example because making the image outlasted the tap:
					// save it and try to copy the link instead.
					console.error("Could not share the slide", error);
				}
			}
			saveImage(image, name);
			if (!(await (copying ?? copyLink(url)))) {
				showNotice("Image saved, but couldn't copy the link");
				return;
			}
			flashShareLabel("Image saved, link copied");
		} finally {
			sharing = false;
		}
	}

	// Starts writing to the clipboard at once, before its first await.
	async function copyLink(url: string): Promise<boolean> {
		try {
			await navigator.clipboard.writeText(url);
			return true;
		} catch {
			return false;
		}
	}

	function flashShareLabel(label: string) {
		shareLabel = label;
		clearTimeout(shareLabelTimer);
		shareLabelTimer = setTimeout(() => (shareLabel = ""), 2500);
	}

	function showNotice(message: string) {
		notice = message;
		clearTimeout(noticeTimer);
		noticeTimer = setTimeout(() => (notice = ""), 3000);
	}
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta itemprop="name" content={title} />
	<meta itemprop="description" content={description} />
	<meta itemprop="image" content="https://skywrapped.app/2026/{wrapped.handle}/og.png" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content="https://skywrapped.app/2026/{wrapped.handle}/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="628" />
</svelte:head>

<svelte:window onkeydown={onKeyDown} />

<div class="page">
	<div class="sw26-bg desktop-only" aria-hidden="true">
		<Rings theme={themes.violet} y={0} sy={0.55} opacity={0.45} />
		<Rings theme={themes.violet} y={100} sy={0.55} opacity={0.45} />
	</div>
	<div class="page-logo desktop-only">
		<Logo size={28} textSize={16} />
	</div>

	<main class="stage">
		<button class="iconbtn side desktop-only" aria-label="Previous slide" disabled={isFirst} onclick={prev}>
			<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
		</button>

		<div class="slide" {@attach keepSlide} {@attach swipe}>
			{#if currentSlide}
				<currentSlide.component {wrapped} />
			{/if}

			<div class="tapzones" data-ui-overlay>
				<button tabindex="-1" aria-label="Previous slide" disabled={isFirst} onclick={prev}></button>
				<button tabindex="-1" aria-label="Next slide" disabled={isLast} onclick={next}></button>
			</div>

			<div class="top">
				<div class="progress" data-ui-overlay>
					{#each slides as slide, index (slide.type)}
						<div class={["segment", index <= current && "seen"]}></div>
					{/each}
				</div>
				<div class="top-row">
					<Logo />
					<button
						class="iconbtn"
						aria-label="Download slide as image"
						disabled={busy}
						onclick={download}
						data-ui-overlay
					>
						<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
							<path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />
						</svg>
					</button>
				</div>
			</div>

			<p class={["notice", isLast && "above-outro"]} role="status" data-ui-overlay>{notice}</p>

			<!-- The last slide carries its own share buttons. -->
			{#if !isLast}
				<div class="bottom" data-ui-overlay>
					<span class="counter">{current + 1} / {slides.length}</span>
					<button class="pill" disabled={busy} onclick={share}>
						<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
							<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><path d="m16 6-4-4-4 4" /><path d="M12 2v13" />
						</svg>
						{shareLabel || "Share this slide"}
					</button>
					<div class="next">
						<button class="iconbtn" aria-label="Next slide" onclick={next}>
							<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
								<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
							</svg>
						</button>
					</div>
				</div>
			{/if}
		</div>

		<button class="iconbtn side desktop-only" aria-label="Next slide" disabled={isLast} onclick={next}>
			<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
		</button>
	</main>

	<p class="hint desktop-only">Use ← and → to move between slides</p>
</div>

<style>
	.page {
		/* app.css sets the font on every element through this variable. */
		--font-sans: "Figtree", system-ui, -apple-system, sans-serif;
		position: fixed;
		inset: 0;
		overflow: hidden;
		background: #0e0c16;
		color: #f4f1fa;
		-webkit-font-smoothing: antialiased;
	}

	.stage {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 32px;
	}

	/* On a phone the slide fills the screen; from 768 px it is a phone-sized card. */
	.slide {
		position: relative;
		width: 100%;
		height: 100dvh;
		overflow: hidden;
		background: #0e0c16;
		container-type: size;
		/* The slide's unit: 1px on the 390×844 design, less on a narrower or shorter slide. */
		--u: min(calc(100cqi / 390), calc(100cqh / 844));
	}

	@media (min-width: 768px) {
		.slide {
			--card-height: min(844px, calc(100dvh - 56px));
			flex-shrink: 0;
			height: var(--card-height);
			width: calc(var(--card-height) * 390 / 844);
			border-radius: 28px;
			box-shadow:
				0 30px 80px rgba(0, 0, 0, 0.6),
				0 0 0 1px rgba(244, 241, 250, 0.1);
		}

		.tapzones {
			display: none;
		}
	}

	.page-logo {
		position: absolute;
		left: 32px;
		top: 28px;
		z-index: 3;
	}

	.hint {
		position: absolute;
		right: 32px;
		bottom: 28px;
		margin: 0;
		z-index: 3;
		font-size: 13px;
		color: #c9c3d6;
	}

	.tapzones {
		position: absolute;
		inset: 0;
		z-index: 1;
		display: flex;
	}

	.tapzones button {
		flex: 1;
		border: 0;
		padding: 0;
		background: none;
		-webkit-tap-highlight-color: transparent;
	}

	.tapzones button:last-child {
		flex: 2;
	}

	.top {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		z-index: 5;
		padding: calc(14px + env(safe-area-inset-top)) 16px 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.progress {
		display: flex;
		gap: 4px;
	}

	.segment {
		flex: 1;
		height: 3px;
		border-radius: 3px;
		background: rgba(244, 241, 250, 0.22);
	}

	.segment.seen {
		background: #f4f1fa;
	}

	.top-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.bottom {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 5;
		padding: 0 16px calc(22px + env(safe-area-inset-bottom));
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.notice {
		position: absolute;
		left: 16px;
		right: 16px;
		bottom: calc(84px + env(safe-area-inset-bottom));
		z-index: 5;
		margin: 0;
		text-align: center;
		font-size: 13px;
		font-weight: 600;
		color: #ffb4a8;
		pointer-events: none;
	}

	/* The last slide has no bottom bar; its own buttons take that place. */
	.notice.above-outro {
		bottom: calc(210px + env(safe-area-inset-bottom));
	}

	.counter {
		width: 64px;
		font-size: 13px;
		font-weight: 700;
		color: #c9c3d6;
	}

	.next {
		width: 64px;
		display: flex;
		justify-content: flex-end;
	}

	svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.iconbtn {
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 1px solid rgba(244, 241, 250, 0.14);
		background: rgba(14, 12, 22, 0.55);
		color: #f4f1fa;
		display: flex;
		align-items: center;
		justify-content: center;
		-webkit-backdrop-filter: blur(10px);
		backdrop-filter: blur(10px);
		cursor: pointer;
		padding: 0;
		flex-shrink: 0;
	}

	.iconbtn.side {
		position: relative;
		z-index: 3;
		width: 56px;
		height: 56px;
	}

	.iconbtn:disabled {
		opacity: 0.35;
		cursor: default;
	}

	.pill {
		height: 48px;
		padding: 0 22px;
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
		white-space: nowrap;
	}

	.pill:disabled {
		cursor: progress;
	}

	.iconbtn:focus-visible,
	.pill:focus-visible {
		outline: 2px solid #a99bff;
		outline-offset: 2px;
	}

	/* Last, so it wins over the display of .iconbtn and the background. */
	@media (max-width: 767.98px) {
		.desktop-only {
			display: none;
		}
	}
</style>
