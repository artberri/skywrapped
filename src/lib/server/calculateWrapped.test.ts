import type { AppBskyActorDefs, AppBskyFeedDefs } from "@atproto/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Like } from "./blueskyClient.ts";
import { calculateWrapped } from "./calculateWrapped.ts";

// These tests pin calculateWrapped's current behaviour, quirks included, so a refactor can't change
// a Wrapped without a test noticing. Fixtures carry only the fields the function reads.

type FeedViewPost = AppBskyFeedDefs.FeedViewPost;
type ProfileView = AppBskyActorDefs.ProfileView;
type ProfileViewDetailed = AppBskyActorDefs.ProfileViewDetailed;

const NOW = new Date("2026-01-15T00:00:00.000Z");
const ME = "me.test";

interface Author {
	did: string;
	handle: string;
	displayName?: string;
	avatar?: string;
}

const author = (name: string, extra: { displayName?: string; avatar?: string } = {}): Author => ({
	did: `did:plc:${name}`,
	handle: name.includes(".") ? name : `${name}.test`,
	...extra,
});

let postId = 0;

interface PostOptions {
	text?: string;
	langs?: string[];
	tags?: string[];
	indexedAt?: string;
	author?: Author;
	uri?: string;
	likeCount?: number;
	repostCount?: number;
	quoteCount?: number;
	replyCount?: number;
	bookmarkCount?: number;
	embed?: unknown;
	replyTo?: Author;
	repostedBy?: Author;
	repostedAt?: string;
}

const post = (options: PostOptions = {}): FeedViewPost => {
	const postAuthor = options.author ?? author(ME);
	const indexedAt = options.indexedAt ?? "2025-03-10T12:00:00.000Z";
	const parent = options.replyTo && {
		$type: "app.bsky.feed.defs#postView",
		uri: "at://did:plc:root/app.bsky.feed.post/root",
		cid: "cid",
		author: options.replyTo,
		record: {},
		indexedAt,
	};
	return {
		post: {
			uri: options.uri ?? `at://${postAuthor.did}/app.bsky.feed.post/${++postId}`,
			cid: "cid",
			author: postAuthor,
			record: {
				$type: "app.bsky.feed.post",
				text: options.text ?? "",
				createdAt: indexedAt,
				langs: options.langs,
				facets: options.tags?.map((tag) => ({
					index: { byteStart: 0, byteEnd: 0 },
					features: [{ $type: "app.bsky.richtext.facet#tag", tag }],
				})),
			},
			indexedAt,
			embed: options.embed,
			likeCount: options.likeCount,
			repostCount: options.repostCount,
			quoteCount: options.quoteCount,
			replyCount: options.replyCount,
			bookmarkCount: options.bookmarkCount,
		},
		reply: parent && { root: parent, parent },
		reason: options.repostedBy && {
			$type: "app.bsky.feed.defs#reasonRepost",
			by: options.repostedBy,
			indexedAt: options.repostedAt ?? indexedAt,
		},
	} as unknown as FeedViewPost;
};

const quoteOf = (quoted: Author) => ({
	$type: "app.bsky.embed.record#view",
	record: {
		$type: "app.bsky.embed.record#viewRecord",
		uri: "at://did:plc:quoted/app.bsky.feed.post/q",
		cid: "cid",
		author: quoted,
		value: {},
		indexedAt: "2025-01-01T00:00:00.000Z",
	},
});

const imageEmbed = {
	$type: "app.bsky.embed.images#view",
	images: [
		{
			thumb: "https://cdn.test/thumb.jpg",
			fullsize: "https://cdn.test/full.jpg",
			alt: "A cat",
			aspectRatio: { width: 4, height: 3 },
		},
	],
};

const profile = (overrides: Partial<ProfileViewDetailed> = {}): ProfileViewDetailed => ({
	did: "did:plc:me",
	handle: ME,
	displayName: "Me",
	followsCount: 10,
	followersCount: 20,
	createdAt: "2023-01-15T00:00:00.000Z",
	...overrides,
});

const calculate = (input: {
	profile?: ProfileViewDetailed;
	feed?: FeedViewPost[];
	likes?: Like[];
	bookmarks?: FeedViewPost[];
	followers?: ProfileView[];
	follows?: ProfileView[];
}) =>
	calculateWrapped({
		year: 2025,
		profile: input.profile ?? profile(),
		feed: input.feed ?? [],
		likes: input.likes ?? [],
		bookmarks: input.bookmarks ?? [],
		followers: input.followers ?? [],
		follows: input.follows ?? [],
	});

const reposted = (options: PostOptions = {}) =>
	post({ author: author("carol"), repostedBy: author(ME), ...options });

const like = (options: PostOptions & { likedAt?: string } = {}): Like => ({
	likedAt: new Date(options.likedAt ?? "2025-03-10T12:00:00.000Z"),
	post: post({ author: author("dave"), ...options }).post,
});

beforeEach(() => {
	vi.useFakeTimers({ toFake: ["Date"] });
	vi.setSystemTime(NOW);
});

afterEach(() => {
	vi.useRealTimers();
});

describe("calculateWrapped", () => {
	it("returns an empty Wrapped for an account with no activity", async () => {
		const wrapped = await calculate({});

		expect(wrapped).toEqual({
			createdAt: NOW.getTime(),
			did: "did:plc:me",
			handle: ME,
			year: 2025,
			displayName: "Me",
			current: { posts: 0, following: 10, followers: 20, accountAge: 3 },
			bestTime: { mostActiveDay: 0, peakPostingHour: 0, averagePostsPerDay: 0 },
			yearActivity: {
				posts: 0,
				replies: 0,
				reposts: 0,
				quotes: 0,
				likes: 0,
				bookmarks: 0,
				byDay: {},
			},
			engagement: { replies: 0, reposts: 0, quotes: 0, likes: 0, bookmarks: 0 },
			topPost: undefined,
			languages: [],
			hashtags: [],
			emojis: { total: 0, champions: [] },
			connections: [],
		});
	});

	describe("profile", () => {
		it("falls back to the handle when there is no display name, and to 0 for missing counts", async () => {
			const wrapped = await calculate({
				profile: profile({
					displayName: undefined,
					followsCount: undefined,
					followersCount: undefined,
				}),
			});

			expect(wrapped.displayName).toBe(ME);
			expect(wrapped.current.following).toBe(0);
			expect(wrapped.current.followers).toBe(0);
		});

		it("rounds the account age to one decimal of a year", async () => {
			const wrapped = await calculate({
				profile: profile({ createdAt: "2024-07-15T00:00:00.000Z" }),
			});

			expect(wrapped.current.accountAge).toBe(1.5);
		});

		it("uses indexedAt for the account age when createdAt is in the future", async () => {
			const wrapped = await calculate({
				profile: profile({
					createdAt: "2027-01-01T00:00:00.000Z",
					indexedAt: "2025-01-15T00:00:00.000Z",
				}),
			});

			expect(wrapped.current.accountAge).toBe(1);
		});

		it("reports an account age of 0 when no timestamp is known", async () => {
			const wrapped = await calculate({ profile: profile({ createdAt: undefined }) });

			expect(wrapped.current.accountAge).toBe(0);
		});
	});

	describe("year activity", () => {
		it("splits the feed into posts, replies, quotes and reposts", async () => {
			const wrapped = await calculate({
				feed: [
					post(),
					post({ replyTo: author("alice") }),
					post({ embed: quoteOf(author("bob")) }),
					post({ embed: quoteOf(author("bob")), replyTo: author("alice") }),
					reposted(),
				],
				likes: [like(), like()],
				bookmarks: [post({ author: author("erin") })],
			});

			expect(wrapped.current.posts).toBe(5);
			// A quote that is also a reply counts once, as a quote.
			expect(wrapped.yearActivity).toMatchObject({
				posts: 1,
				replies: 1,
				quotes: 2,
				reposts: 1,
				likes: 2,
				bookmarks: 1,
			});
		});

		it("counts activity per day of the year, on the day the person posted, reposted or liked", async () => {
			const wrapped = await calculate({
				feed: [
					post({ indexedAt: "2025-03-10T09:00:00.000Z" }),
					post({ indexedAt: "2025-03-10T22:00:00.000Z" }),
					reposted({
						indexedAt: "2024-05-01T10:00:00.000Z",
						repostedAt: "2025-03-12T10:00:00.000Z",
					}),
				],
				likes: [
					like({ indexedAt: "2024-05-01T10:00:00.000Z", likedAt: "2025-01-01T10:00:00.000Z" }),
					like({ indexedAt: "2024-05-01T10:00:00.000Z", likedAt: "2025-03-10T10:00:00.000Z" }),
				],
			});

			expect(wrapped.yearActivity.byDay).toEqual({ 1: 1, 69: 3, 71: 1 });
		});
	});

	describe("best time", () => {
		it("picks the day and hour with most posts, earliest on ties", async () => {
			const wrapped = await calculate({
				feed: [
					post({ indexedAt: "2025-03-10T09:15:00.000Z" }), // Monday
					post({ indexedAt: "2025-03-10T21:00:00.000Z" }), // Monday
					post({ indexedAt: "2025-03-12T21:30:00.000Z" }), // Wednesday
					post({ indexedAt: "2025-03-13T09:00:00.000Z" }), // Thursday
				],
			});

			expect(wrapped.bestTime).toEqual({
				mostActiveDay: 1,
				peakPostingHour: 9,
				averagePostsPerDay: 0,
			});
		});

		it("times a repost by when it was reposted, not by the reposted post", async () => {
			const wrapped = await calculate({
				feed: [
					post({ indexedAt: "2025-03-10T09:00:00.000Z" }), // Monday
					reposted({
						indexedAt: "2024-05-01T09:00:00.000Z", // Wednesday
						repostedAt: "2025-03-13T21:00:00.000Z", // Thursday
					}),
					reposted({
						indexedAt: "2024-05-01T09:00:00.000Z",
						repostedAt: "2025-03-13T21:30:00.000Z",
					}),
				],
			});

			expect(wrapped.bestTime).toMatchObject({ mostActiveDay: 4, peakPostingHour: 21 });
		});

		it("averages the whole feed over 365 days, to one decimal", async () => {
			const wrapped = await calculate({ feed: Array.from({ length: 400 }, () => post()) });

			expect(wrapped.bestTime.averagePostsPerDay).toBe(1.1);
		});
	});

	describe("engagement", () => {
		it("counts the user's own posts that got each kind of engagement, ignoring reposts", async () => {
			const wrapped = await calculate({
				feed: [
					post({ likeCount: 3, replyCount: 1 }),
					post({ replyTo: author("alice"), repostCount: 2, likeCount: 1 }),
					post({ embed: quoteOf(author("bob")), quoteCount: 1, bookmarkCount: 4 }),
					post({ likeCount: 0 }),
					reposted({ likeCount: 100, replyCount: 9 }),
				],
			});

			expect(wrapped.engagement).toEqual({
				replies: 1,
				reposts: 1,
				quotes: 1,
				likes: 2,
				bookmarks: 1,
			});
		});
	});

	describe("top post", () => {
		it("picks the post with most likes plus reposts plus quotes, skipping reposts and quotes", async () => {
			const wrapped = await calculate({
				feed: [
					post({ text: "runner-up", likeCount: 6 }),
					post({
						text: "winner",
						uri: "at://did:plc:me/app.bsky.feed.post/abc",
						likeCount: 5,
						repostCount: 1,
						quoteCount: 1,
						embed: imageEmbed,
					}),
					post({ text: "tie", likeCount: 7 }),
					reposted({ likeCount: 100 }),
					post({ embed: quoteOf(author("bob")), likeCount: 50 }),
				],
			});

			expect(wrapped.topPost).toEqual({
				link: "https://bsky.app/profile/did:plc:me/post/abc",
				text: "winner",
				image: {
					url: "https://cdn.test/thumb.jpg",
					alt: "A cat",
					aspectRatio: { width: 4, height: 3 },
				},
				likes: 5,
				reposts: 2,
			});
		});

		it("takes the image from a record-with-media embed", async () => {
			const wrapped = await calculate({
				feed: [
					post({
						embed: {
							$type: "app.bsky.embed.recordWithMedia#view",
							record: { record: { $type: "app.bsky.embed.record#viewNotFound" } },
							media: imageEmbed,
						},
					}),
				],
			});

			expect(wrapped.topPost?.image?.url).toBe("https://cdn.test/thumb.jpg");
		});
	});

	describe("languages", () => {
		it("shares each language over all posts, counting posts without languages in the total", async () => {
			const wrapped = await calculate({
				feed: [
					post({ langs: ["en"] }),
					post({ langs: ["en", "es"] }),
					post({ langs: [] }),
					post({ langs: ["es"] }),
					reposted({ langs: ["fr"] }),
				],
			});

			expect(wrapped.languages).toEqual([
				{ code: "en", name: "English", percentage: 40 },
				{ code: "es", name: "Spanish", percentage: 40 },
			]);
		});
	});

	describe("hashtags", () => {
		it("merges tags case-insensitively from posts, reposts and likes, keeping the first spelling", async () => {
			const wrapped = await calculate({
				feed: [
					post({ tags: ["Svelte", "bluesky"] }),
					post({ tags: ["svelte"] }),
					reposted({ tags: ["Bluesky"] }),
				],
				likes: [like({ tags: ["SVELTE", "atproto"] })],
			});

			expect(wrapped.hashtags).toEqual([
				{ hashtag: "Svelte", count: 3 },
				{ hashtag: "bluesky", count: 2 },
				{ hashtag: "atproto", count: 1 },
			]);
		});

		it("keeps the top five", async () => {
			const wrapped = await calculate({
				feed: [post({ tags: ["a", "b", "c", "d", "e", "f"] }), post({ tags: ["f"] })],
			});

			expect(wrapped.hashtags.map(({ hashtag }) => hashtag)).toEqual(["f", "a", "b", "c", "d"]);
		});
	});

	describe("emojis", () => {
		it("counts emojis in the user's posts, leaving out shapes, arrows, stars and keycaps", async () => {
			const wrapped = await calculate({
				feed: [
					post({ text: "Love it 😀😀 🟥 🎉" }),
					post({ text: "😀 1\u{FE0F}\u{20E3} ⭐ ⬛" }),
					reposted({ text: "🔥🔥🔥" }),
				],
			});

			expect(wrapped.emojis).toEqual({
				total: 4,
				champions: [
					{ emoji: "😀", count: 3 },
					{ emoji: "🎉", count: 1 },
				],
			});
		});
	});

	describe("connections", () => {
		it("counts both authors of a quote that is also a reply", async () => {
			const wrapped = await calculate({
				feed: [post({ embed: quoteOf(author("bob")), replyTo: author("alice") })],
			});

			expect(wrapped.connections.map(({ handle }) => handle)).toEqual(["bob.test", "alice.test"]);
		});

		it("ranks the five accounts the user interacted with most, leaving out the user", async () => {
			const alice = author("alice", { displayName: "Alice", avatar: "https://cdn.test/alice.jpg" });
			const bob = author("bob");
			const liked = [
				alice,
				bob,
				alice,
				author(ME),
				author(ME),
				author("carol"),
				author("dave"),
				author("erin"),
				author("frank"),
				alice,
				bob,
			];

			const wrapped = await calculate({
				likes: liked.map((likedAuthor) => like({ author: likedAuthor })),
				follows: [{ did: alice.did, handle: alice.handle }],
				followers: [{ did: bob.did, handle: bob.handle }],
			});

			expect(wrapped.connections).toEqual([
				{
					handle: "alice.test",
					displayName: "Alice",
					avatar: "https://cdn.test/alice.jpg",
					following: true,
					followsYou: false,
				},
				{
					handle: "bob.test",
					displayName: "bob.test",
					avatar: "",
					following: false,
					followsYou: true,
				},
				{
					handle: "carol.test",
					displayName: "carol.test",
					avatar: "",
					following: false,
					followsYou: false,
				},
				{
					handle: "dave.test",
					displayName: "dave.test",
					avatar: "",
					following: false,
					followsYou: false,
				},
				{
					handle: "erin.test",
					displayName: "erin.test",
					avatar: "",
					following: false,
					followsYou: false,
				},
			]);
		});

		it("counts reposted, quoted and replied-to authors, likes and bookmarks as interactions", async () => {
			const wrapped = await calculate({
				feed: [
					reposted(),
					post({ embed: quoteOf(author("bob")) }),
					post({ replyTo: author("alice") }),
				],
				likes: [like()],
				bookmarks: [post({ author: author("erin") }), post({ author: author("erin") })],
			});

			expect(wrapped.connections.map(({ handle }) => handle)).toEqual([
				"erin.test",
				"carol.test",
				"bob.test",
				"alice.test",
				"dave.test",
			]);
		});
	});
});
