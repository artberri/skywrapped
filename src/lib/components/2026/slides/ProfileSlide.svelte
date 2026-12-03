<script lang="ts">
	import type { Wrapped } from "#lib/server/domain/wrapped.ts";
	import Liquid from "../Liquid.svelte";
	import Slide from "../Slide.svelte";
	import Stats from "../Stats.svelte";
	import { formatCount } from "../formatCount.ts";
	import { themes } from "../themes.ts";
	import { u } from "../units.ts";

	interface Props {
		wrapped: Wrapped;
	}

	let { wrapped }: Props = $props();
	const theme = themes.coral;

	// The Wrapped has no avatar of its own, so the account gets its initials.
	let initials = $derived(
		(wrapped.displayName || wrapped.handle)
			.split(/[\s.]+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((word) => [...word][0] ?? "")
			.join("")
			.toUpperCase(),
	);
	// accountAge is fractional; the slide shows whole years.
	let years = $derived(Math.floor(wrapped.current.accountAge));
	let stats = $derived([
		{ label: "Posts", value: formatCount(wrapped.current.posts) },
		{ label: "Followers", value: formatCount(wrapped.current.followers) },
		{ label: "Following", value: formatCount(wrapped.current.following) },
		{
			label: "On Bluesky",
			value: years < 1 ? "Under a year" : years === 1 ? "1 year" : `${formatCount(years)} years`,
		},
	]);
</script>

<Slide>
	{#snippet background()}
		<Liquid {theme} left={u(-150)} top={u(-120)} size={u(690)} />
		<div class="sw26-fade" style:top={u(250)} style:height={u(260)}></div>
	{/snippet}

	<div class="profile">
		<div class="avatar-row">
			<div class="avatar" aria-hidden="true" style:width={u(196)} style:height={u(196)} style:font-size={u(64)}>
				{initials}
			</div>
		</div>
		<div class="where" style:gap={u(26)}>
			<h2 class="disp" style:font-size={u(24)}>First of all, here’s where you stand today</h2>
			<Stats {stats} color={theme.accent} size={30} />
		</div>
	</div>
</Slide>

<style>
	.profile {
		flex: 1;
		display: flex;
		flex-direction: column;
		padding-bottom: 8px;
		min-height: 0;
	}

	.avatar-row {
		display: flex;
		justify-content: center;
		padding-top: 8px;
	}

	.avatar {
		border-radius: 50%;
		background: linear-gradient(140deg, #ffd36e, #ff6b5a);
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: "Unbounded", system-ui, sans-serif;
		font-weight: 700;
		color: #0e0c16;
		flex-shrink: 0;
	}

	.where {
		margin-top: auto;
		display: flex;
		flex-direction: column;
	}

	h2 {
		text-wrap: balance;
	}
</style>
