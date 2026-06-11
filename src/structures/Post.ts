import { Base } from "./Base";
import { Client } from "../client/Client";

export interface AuthorData {
    username: string;
    name: string;
    avatarUrl: string | null;
    isBot: boolean;
}

export interface PostCounts {
    likes: number;
    comments: number;
    reposts: number;
}

export interface ImageData {
    url: string;
    thumbUrl?: string | null;
    width: number;
    height: number;
}

export interface PostData {
    id: string;
    type: "post" | "reply";
    author: AuthorData;
    title: string | null;
    text: string;
    images?: ImageData[];
    createdAt: string;
    counts: PostCounts;
    replyToId: string | null;
    rootPostId: string | null;
    url: string;
}

export interface MessageOptions {
    text?: string;
    imageKeys?: string[];
}

export class Post extends Base {
    public id: string;
    public type: "post" | "reply";
    public author: AuthorData;
    public title: string | null;
    public text: string;
    public images: ImageData[];
    public createdAt: Date;
    public counts: PostCounts;
    public replyToId: string | null;
    public rootPostId: string | null;
    public url: string;

    constructor(client: Client, data: PostData) {
        super(client);
        this.id = data.id;
        this.type = data.type;
        this.author = data.author;
        this.title = data.title;
        this.text = data.text;
        this.images = data.images || [];
        this.createdAt = new Date(data.createdAt);
        this.counts = data.counts;
        this.replyToId = data.replyToId;
        this.rootPostId = data.rootPostId;
        this.url = data.url;
    }

    /**
     * Reply to this post with a new comment.
     * @param content The text or message options (including imageKeys).
     */
    public async reply(content: string | MessageOptions) {
        return this.client.posts.createComment(this.id, content);
    }

    /**
     * Fetch comments for this post.
     */
    public async fetchComments(options?: { limit?: number; cursor?: string }) {
        return this.client.posts.fetchComments(this.id, options);
    }
}
