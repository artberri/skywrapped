<script lang="ts">
	import type { Theme } from "./themes.ts";

	interface Props {
		theme: Theme;
		/** Width and height of the blob, as a CSS length. */
		size: string;
		left: string;
		top?: string;
		bottom?: string;
		opacity?: number;
	}

	let { theme, size, left, top, bottom, opacity = 1 }: Props = $props();
</script>

<div
	class="sw26-liquid"
	style:width={size}
	style:height={size}
	style:left
	style:top
	style:bottom
	style:--a={theme.a}
	style:--b={theme.b}
	style:--c={theme.c}
	style:opacity
></div>
