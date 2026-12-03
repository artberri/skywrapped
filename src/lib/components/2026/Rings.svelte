<script lang="ts">
	import type { Theme } from "./themes.ts";

	interface Props {
		theme: Theme;
		/** Vertical position of the rings' centre, as a percentage of the slide's height. */
		y: number;
		/** Vertical squash of the rings: 1 is a circle. */
		sy?: number;
		opacity?: number;
		/** Leaves the centre empty, for text that sits on the rings. */
		hole?: boolean;
	}

	let { theme, y, sy = 0.5, opacity = 1, hole = false }: Props = $props();
</script>

<div
	class="sw26-ringbox"
	style:top="calc({y}% - 700px)"
	style:--a={theme.a}
	style:--b={theme.b}
	style:--c={theme.c}
	style:--sy={sy}
	style:opacity
>
	<div class={["sw26-rings", hole && "sw26-hole"]}></div>
</div>
