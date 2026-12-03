<script lang="ts">
	import type { Wrapped } from "#lib/server/domain/wrapped.ts";
	import Liquid from "../Liquid.svelte";
	import Slide from "../Slide.svelte";
	import { initials } from "../initials.ts";
	import { themes } from "../themes.ts";
	import { u } from "../units.ts";

	interface Props {
		wrapped: Wrapped;
	}

	let { wrapped }: Props = $props();
	const theme = themes.blue;

	// Where each of the (up to five) avatars lies on the pile, and the colours of its initials when
	// the person has no avatar.
	const tiles = [
		{ left: 30, top: 40, turn: -8, from: "#FFB38A", to: "#FF6B8A" },
		{ left: 140, top: 10, turn: 6, from: "#B6F25C", to: "#33D6C2" },
		{ left: 230, top: 60, turn: -4, from: "#A99BFF", to: "#FF7DC8" },
		{ left: 80, top: 150, turn: 9, from: "#7CC2FF", to: "#6E5BFF" },
		{ left: 196, top: 168, turn: -6, from: "#FFD36E", to: "#FF8F80" },
	];

	// The pile's unit: the slide's, a fifth smaller on a short slide, where the list needs the room.
	const p = (px: number): string => `calc(${px} * var(--pile))`;

	// People whose avatar failed to load, for example after they changed it: they get initials.
	let broken = $state<Record<string, boolean>>({});

	let crew = $derived(wrapped.connections.slice(0, tiles.length));

	function badge(person: Wrapped["connections"][number]): string | undefined {
		if (!person.following) {
			return undefined;
		}
		return person.followsYou ? "Mutual" : "Following";
	}
</script>

<Slide>
	{#snippet background()}
		<Liquid {theme} left={u(-170)} top={u(-170)} size={u(720)} />
		<div class="sw26-fade" style:top={u(250)} style:height={u(200)}></div>
	{/snippet}

	<div class="crew">
		<div class="pile" style:height={p(250)} aria-hidden="true">
			{#each crew as person, index (person.handle)}
				{@const tile = tiles[index]}
				{#if tile}
					<div
						class="tile"
						style:left={p(tile.left)}
						style:top={p(tile.top)}
						style:width={p(104)}
						style:height={p(104)}
						style:rotate="{tile.turn}deg"
					>
						{#if person.avatar && !broken[person.handle]}
							<img src={person.avatar} alt="" onerror={() => (broken[person.handle] = true)} />
						{:else}
							<div
								class="initials"
								style:background="linear-gradient(140deg, {tile.from}, {tile.to})"
								style:font-size={p(32)}
							>
								{initials(person.displayName || person.handle)}
							</div>
						{/if}
					</div>
				{/if}
			{/each}
		</div>
		<h2 class="disp" style:font-size={u(28)} style:margin-top={u(18)}>Your sky crew</h2>
		<ol style:margin-top={u(16)} style:gap={u(12)}>
			{#each crew as person, index (person.handle)}
				{@const label = badge(person)}
				<li>
					<span class="disp rank">{index + 1}</span>
					<div class="who">
						<span class="name" style:color={theme.accent}>{person.displayName || person.handle}</span>
						<span class="handle">@{person.handle}</span>
					</div>
					{#if label}
						<span class="badge" style:color={theme.accent}>{label}</span>
					{/if}
				</li>
			{/each}
		</ol>
	</div>
</Slide>

<style>
	.crew {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
	}

	.crew {
		--pile: var(--u);
	}

	@container (max-height: 760px) {
		.crew {
			--pile: calc(var(--u) * 0.8);
		}
	}

	.pile {
		position: relative;
		flex-shrink: 0;
		/* Centres the pile, which is drawn 334 units wide, on the slide. */
		width: calc(334 * var(--pile));
		margin-inline: auto;
	}

	.tile {
		position: absolute;
		border-radius: 14px;
		overflow: hidden;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
	}

	.tile img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.initials {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: "Unbounded", system-ui, sans-serif;
		font-weight: 700;
		color: #0e0c16;
	}

	ol {
		list-style: none;
		padding: 0;
		display: flex;
		flex-direction: column;
	}

	li {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.rank {
		width: 14px;
		flex-shrink: 0;
		font-size: 16px;
		color: #aba4bd;
	}

	.who {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.name,
	.handle {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.name {
		font-size: 16px;
		font-weight: 700;
	}

	.handle {
		font-size: 13px;
		color: #aba4bd;
	}

	.badge {
		flex-shrink: 0;
		font-size: 12px;
		font-weight: 700;
		padding: 4px 10px;
		border-radius: 999px;
		border: 1px solid color-mix(in srgb, currentColor 50%, transparent);
	}
</style>
