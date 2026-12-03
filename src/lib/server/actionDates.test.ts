import type { AppBskyFeedDefs } from "@atproto/api";
import { describe, expect, it } from "vitest";
import { feedItemActedAt, pickYear } from "./actionDates.ts";

type FeedViewPost = AppBskyFeedDefs.FeedViewPost;

const ownPost = (createdAt: string, indexedAt = createdAt): FeedViewPost =>
	({
		post: {
			uri: `at://did:plc:me/app.bsky.feed.post/${createdAt}`,
			record: { $type: "app.bsky.feed.post", text: "", createdAt },
			indexedAt,
		},
	}) as unknown as FeedViewPost;

const repostOf = (postCreatedAt: string, repostedAt: string): FeedViewPost =>
	({
		...ownPost(postCreatedAt),
		reason: { $type: "app.bsky.feed.defs#reasonRepost", by: {}, indexedAt: repostedAt },
	}) as unknown as FeedViewPost;

describe("feedItemActedAt", () => {
	it("dates a post by its record's createdAt", () => {
		expect(
			feedItemActedAt(ownPost("2026-03-10T09:00:00.000Z", "2026-03-11T00:00:00.000Z")),
		).toEqual(new Date("2026-03-10T09:00:00.000Z"));
	});

	it("dates a post by its indexedAt when its createdAt is in the future", () => {
		expect(
			feedItemActedAt(ownPost("2999-01-01T00:00:00.000Z", "2026-03-11T00:00:00.000Z")),
		).toEqual(new Date("2026-03-11T00:00:00.000Z"));
	});

	it("dates a repost by when it was reposted, not by the reposted post", () => {
		expect(
			feedItemActedAt(repostOf("2024-05-01T00:00:00.000Z", "2026-03-12T10:00:00.000Z")),
		).toEqual(new Date("2026-03-12T10:00:00.000Z"));
	});
});

describe("pickYear", () => {
	const byFeedDate = (items: FeedViewPost[]) => pickYear(items, 2026, feedItemActedAt);

	it("keeps a repost of an older post among the year's items and goes on", () => {
		const items = [
			ownPost("2026-06-01T00:00:00.000Z"),
			repostOf("2024-05-01T00:00:00.000Z", "2026-05-20T00:00:00.000Z"),
			ownPost("2026-05-01T00:00:00.000Z"),
		];

		expect(byFeedDate(items)).toEqual({ items, done: false });
	});

	it("skips items from the next year without stopping", () => {
		const items = [
			ownPost("2027-01-02T00:00:00.000Z"),
			repostOf("2026-12-30T00:00:00.000Z", "2027-01-01T00:00:00.000Z"),
			ownPost("2026-12-31T00:00:00.000Z"),
		];

		expect(byFeedDate(items)).toEqual({ items: [items[2]], done: false });
	});

	it("stops at the first item the person made before the year, in UTC", () => {
		const items = [
			ownPost("2026-01-01T00:00:00.000Z"),
			ownPost("2025-12-31T23:59:59.999Z"),
			ownPost("2026-01-01T00:00:01.000Z"),
		];

		expect(byFeedDate(items)).toEqual({ items: [items[0]], done: true });
	});

	it("stops at a repost made before the year", () => {
		const items = [
			ownPost("2026-01-02T00:00:00.000Z"),
			repostOf("2026-01-01T00:00:00.000Z", "2025-12-31T12:00:00.000Z"),
		];

		expect(byFeedDate(items)).toEqual({ items: [items[0]], done: true });
	});

	it("skips items it can't date", () => {
		const items = [{ at: undefined }, { at: new Date("2026-02-01T00:00:00.000Z") }];

		expect(pickYear(items, 2026, (item) => item.at)).toEqual({ items: [items[1]], done: false });
	});

	it("picks likes by when they were given", () => {
		const likes = [
			{ likedAt: new Date("2027-01-01T00:00:00.000Z") },
			{ likedAt: new Date("2026-04-01T00:00:00.000Z") },
			{ likedAt: new Date("2025-12-31T23:00:00.000Z") },
		];

		expect(pickYear(likes, 2026, (like) => like.likedAt)).toEqual({
			items: [likes[1]],
			done: true,
		});
	});
});
