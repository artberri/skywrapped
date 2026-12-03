<script lang="ts">
	import type { Theme } from "./themes.ts";

	interface Props {
		theme: Theme;
		/** Height of the box the tunnel is clipped to, from the top of the slide. */
		height?: string;
		opacity?: number;
	}

	let { theme, height = "100%", opacity = 1 }: Props = $props();
</script>

<div class="sw26-tunnel-box" style:height>
	<div class="sw26-tunnel" style:--a={theme.a} style:--b={theme.b} style:--c={theme.c} style:opacity></div>
</div>
