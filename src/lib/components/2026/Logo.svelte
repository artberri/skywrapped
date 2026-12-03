<script lang="ts">
	interface Props {
		/** Size of the butterfly mark, in pixels. */
		size?: number;
		/** Font size of the "Sky Wrapped" wordmark, in pixels. */
		textSize?: number;
		/** Shows the "Sky Wrapped" wordmark next to the butterfly. */
		name?: boolean;
		class?: string;
	}

	let { size = 22, textSize = 13, name = true, class: className }: Props = $props();
</script>

<div class={["wordmark", className]}>
	<svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
		<path d="M30 50C30 50 15 35 20 20C25 5 40 15 45 30L50 50" fill="currentColor" opacity="0.9" />
		<path d="M70 50C70 50 85 35 80 20C75 5 60 15 55 30L50 50" fill="currentColor" opacity="0.9" />
		<path d="M30 50C30 50 10 60 15 80C20 95 40 85 45 65L50 50" fill="currentColor" opacity="0.7" />
		<path d="M70 50C70 50 90 60 85 80C80 95 60 85 55 65L50 50" fill="currentColor" opacity="0.7" />
		<ellipse cx="50" cy="50" rx="3" ry="15" fill="currentColor" />
	</svg>
	{#if name}
		<span style:font-size="{textSize}px">Sky Wrapped</span>
	{/if}
</div>

<style>
	/* Not .logo: app.css styles that class globally. */
	.wordmark {
		display: flex;
		align-items: center;
		gap: 8px;
		color: #f4f1fa;
	}

	svg {
		flex-shrink: 0;
	}

	span {
		font-family: "Unbounded", system-ui, sans-serif;
		font-weight: 700;
		letter-spacing: -0.01em;
	}
</style>
