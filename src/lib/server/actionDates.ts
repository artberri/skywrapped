import type { AppBskyFeedDefs, AppBskyFeedPost } from "@atproto/api";
import { getSortAtTimestamp } from "./timestampUtils.ts";

type FeedViewPost = AppBskyFeedDefs.FeedViewPost;

/**
 * When the person acted on a feed item from their author feed: a repost by when they reposted,
 * their own post by when they wrote it. The reposted post's own date says nothing about the
 * person's year.
 */
export const feedItemActedAt = (item: FeedViewPost): Date | undefined => {
	if (item.reason?.$type === "app.bsky.feed.defs#reasonRepost") {
		const reason = item.reason as AppBskyFeedDefs.ReasonRepost;
		return getSortAtTimestamp(undefined, reason.indexedAt);
	}

	const record = item.post.record as Partial<AppBskyFeedPost.Main>;
	return getSortAtTimestamp(record.createdAt, item.post.indexedAt);
};

/**
 * Picks a page's items made in `year` (UTC), newest first as the API returns them. `done` says the
 * page reached an item made before the year, so older pages need not be fetched. Items from a
 * later year or with no date are skipped without stopping.
 */
export const pickYear = <T>(
	items: T[],
	year: number,
	actedAt: (item: T) => Date | undefined,
): { items: T[]; done: boolean } => {
	const picked: T[] = [];
	for (const item of items) {
		const date = actedAt(item);
		if (!date) {
			continue;
		}

		const itemYear = date.getUTCFullYear();
		if (itemYear < year) {
			return { items: picked, done: true };
		}
		if (itemYear === year) {
			picked.push(item);
		}
	}
	return { items: picked, done: false };
};
