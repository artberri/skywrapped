import type {
	Agent,
	AppBskyActorDefs,
	AppBskyFeedDefs,
	AppBskyFeedLike,
	AppBskyGraphGetListsWithMembership,
} from "@atproto/api";
import { feedItemActedAt, pickYear } from "./actionDates.ts";
import { getSortAtTimestamp } from "./timestampUtils.ts";

type FeedViewPost = AppBskyFeedDefs.FeedViewPost;
type ProfileViewDetailed = AppBskyActorDefs.ProfileViewDetailed;
type ProfileView = AppBskyActorDefs.ProfileView;
type ListWithMembership = AppBskyGraphGetListsWithMembership.ListWithMembership;
type PostView = AppBskyFeedDefs.PostView;

/** A like the account gave: when it gave it, and the post it liked. */
export interface Like {
	likedAt: Date;
	post: PostView;
}

export class BlueskyClient {
	constructor(private agent: Agent) {}

	async getFeedByYear(actor: string, year: number): Promise<FeedViewPost[]> {
		const allPosts: FeedViewPost[] = [];
		let cursor: string | undefined = undefined;
		let hasMore = true;

		while (hasMore) {
			const response = await this.agent.getAuthorFeed({
				actor,
				limit: 100,
				cursor,
			});

			const posts = response.data.feed;
			if (posts.length === 0) {
				break;
			}

			// Reposts of older posts sit among the year's items, so date each by the person's action.
			const page = pickYear(posts, year, feedItemActedAt);
			allPosts.push(...page.items);
			if (page.done) {
				break;
			}

			// Update cursor for next iteration
			cursor = response.data.cursor;
			hasMore = !!cursor;
		}

		return allPosts;
	}

	async getProfile(actor: string): Promise<ProfileViewDetailed> {
		const response = await this.agent.getProfile({ actor });
		return response.data;
	}

	async getFollowers(actor: string): Promise<ProfileView[]> {
		const followers: ProfileView[] = [];
		let cursor: string | undefined = undefined;
		let hasMore = true;

		while (hasMore) {
			const response = await this.agent.getFollowers({
				actor,
				limit: 100,
				cursor,
			});

			followers.push(...response.data.followers);
			cursor = response.data.cursor;
			hasMore = !!cursor;
		}

		return followers;
	}

	async getFollows(actor: string): Promise<ProfileView[]> {
		const follows: ProfileView[] = [];
		let cursor: string | undefined = undefined;
		let hasMore = true;

		while (hasMore) {
			const response = await this.agent.getFollows({
				actor,
				limit: 100,
				cursor,
			});

			follows.push(...response.data.follows);
			cursor = response.data.cursor;
			hasMore = !!cursor;
		}

		return follows;
	}

	async getListsWithMembership(actor: string): Promise<ListWithMembership[]> {
		const lists: ListWithMembership[] = [];
		let cursor: string | undefined = undefined;
		let hasMore = true;

		while (hasMore) {
			const response = await this.agent.app.bsky.graph.getListsWithMembership({
				actor,
				limit: 100,
				cursor,
			});

			lists.push(...response.data.listsWithMembership);
			cursor = response.data.cursor;
			hasMore = !!cursor;
		}

		return lists;
	}

	/**
	 * The likes the account gave in `year`, dated by the like record's own `createdAt`. Read from the
	 * account's like records, because `getActorLikes` only dates the liked post. Likes of posts that
	 * can no longer be loaded (deleted, or from blocked accounts) are left out, as before.
	 */
	async getLikesByYear(actor: string, year: number): Promise<Like[]> {
		const allLikes: Like[] = [];
		let cursor: string | undefined = undefined;
		let hasMore = true;

		while (hasMore) {
			// Newest first: listRecords returns records in reverse order of their keys by default.
			const response = await this.agent.com.atproto.repo.listRecords({
				repo: actor,
				collection: "app.bsky.feed.like",
				limit: 100,
				cursor,
			});

			if (response.data.records.length === 0) {
				break;
			}

			const records = response.data.records.flatMap((record) => {
				const value = record.value as Partial<AppBskyFeedLike.Record>;
				const likedAt = getSortAtTimestamp(value.createdAt, undefined);
				const uri = value.subject?.uri;
				return likedAt && uri ? [{ likedAt, uri }] : [];
			});

			const page = pickYear(records, year, (record) => record.likedAt);
			const posts = await this.getPostsByUri(page.items.map((record) => record.uri));
			for (const { likedAt, uri } of page.items) {
				const post = posts.get(uri);
				if (post) {
					allLikes.push({ likedAt, post });
				}
			}
			if (page.done) {
				break;
			}

			cursor = response.data.cursor;
			hasMore = !!cursor;
		}

		return allLikes;
	}

	/** Loads posts by URI, `getPosts`' limit of 25 at a time. Posts that can't be loaded are missing. */
	private async getPostsByUri(uris: string[]): Promise<Map<string, PostView>> {
		const batches: string[][] = [];
		for (let i = 0; i < uris.length; i += 25) {
			batches.push(uris.slice(i, i + 25));
		}

		const responses = await Promise.all(
			batches.map((batch) => this.agent.getPosts({ uris: batch })),
		);
		return new Map(
			responses.flatMap((response) => response.data.posts).map((post) => [post.uri, post]),
		);
	}

	async getBookmarksByYear(year: number): Promise<FeedViewPost[]> {
		const allBookmarks: FeedViewPost[] = [];
		let cursor: string | undefined = undefined;
		let hasMore = true;

		while (hasMore) {
			const response = await this.agent.app.bsky.bookmark.getBookmarks({
				limit: 100,
				cursor,
			});

			const bookmarks = response.data.bookmarks;
			if (bookmarks.length === 0) {
				break;
			}

			// Check if we've reached bookmarks from a previous year
			let foundPreviousYear = false;
			for (const bookmark of bookmarks) {
				if (!bookmark.createdAt) {
					continue;
				}

				const bookmarkDate = new Date(bookmark.createdAt);
				const bookmarkYear = bookmarkDate.getFullYear();

				if (bookmarkYear < year) {
					foundPreviousYear = true;
					break;
				}

				// Only collect bookmarks from the target year
				// The bookmark.item contains the PostView
				if (bookmarkYear === year && bookmark.item.$type === "app.bsky.feed.defs#postView") {
					// Convert BookmarkView to FeedViewPost format
					allBookmarks.push({
						post: bookmark.item as AppBskyFeedDefs.PostView,
					});
				}
			}

			// If we found bookmarks from a previous year, we can stop
			if (foundPreviousYear) {
				break;
			}

			// Update cursor for next iteration
			cursor = response.data.cursor;
			hasMore = !!cursor;
		}

		return allBookmarks;
	}
}
