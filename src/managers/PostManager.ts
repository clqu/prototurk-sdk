import { Client } from "../client/Client";
import { Post, type PostData, type MessageOptions } from "../structures/Post";
import { Endpoints } from "../util/Constants";
import { Collection } from "../util/Collection";

export interface PostListResponse {
    items: PostData[];
    nextCursor: string | null;
}

export class PostManager {
    public readonly client: Client;
    public cache: Collection<string, Post>;

    constructor(client: Client) {
        this.client = client;
        this.cache = new Collection<string, Post>();
    }

    /**
     * Fetch a single post by ID.
     */
    public async fetch(id: string): Promise<Post> {
        const data = await this.client.rest.get<{ post: PostData }>(
            `${Endpoints.POSTS}/${id}`,
        );
        const post = new Post(this.client, data.post);
        this.cache.set(post.id, post);
        return post;
    }

    /**
     * Create a new top-level post.
     */
    public async create(content: string | MessageOptions): Promise<Post> {
        const payload =
            typeof content === "string" ? { text: content } : content;
        const data = await this.client.rest.post<{ id: string; url: string }>(
            Endpoints.POSTS,
            { body: payload },
        );
        // The create response doesn't return the full post object, just id and url.
        // We should fetch it to return the full Post object.
        return this.fetch(data.id);
    }

    /**
     * List comments for a post.
     */
    public async fetchComments(
        postId: string,
        options?: { limit?: number; cursor?: string },
    ): Promise<PostListResponse> {
        return this.client.rest.get<PostListResponse>(
            `${Endpoints.POSTS}/${postId}/comments`,
            { query: options },
        );
    }

    /**
     * Create a comment on a post.
     */
    public async createComment(
        postId: string,
        content: string | MessageOptions,
    ): Promise<Post> {
        const payload =
            typeof content === "string" ? { text: content } : content;
        const data = await this.client.rest.post<{ id: string; url: string }>(
            `${Endpoints.POSTS}/${postId}/comments`,
            { body: payload },
        );
        return this.fetch(data.id);
    }

    /**
     * List the public feed.
     */
    public async fetchFeed(options?: {
        limit?: number;
        cursor?: string;
    }): Promise<PostListResponse> {
        return this.client.rest.get<PostListResponse>(Endpoints.FEED, { query: options });
    }

    /**
     * Search public posts.
     */
    public async search(
        q: string,
        options?: { limit?: number },
    ): Promise<PostListResponse> {
        return this.client.rest.get<PostListResponse>(Endpoints.SEARCH, {
            query: { q, ...options }
        });
    }
}
