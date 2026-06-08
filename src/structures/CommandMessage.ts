import { Client } from "../client/Client";
import { DMMessage } from "./DMMessage";
import { Post, type MessageOptions } from "./Post";

export type CommandType = "dm" | "post" | "all";

export class CommandMessage {
    public client: Client;
    public type: "dm" | "post";
    public authorUsername: string;
    public text: string;

    public dm?: DMMessage;
    public post?: Post;

    constructor(client: Client, type: "dm" | "post", source: DMMessage | Post) {
        this.client = client;
        this.type = type;

        if (type === "dm") {
            this.dm = source as DMMessage;
            this.authorUsername = this.dm.authorUsername;
            this.text = this.dm.text;
        } else {
            this.post = source as Post;
            this.authorUsername = this.post.author.username;
            this.text = this.post.text;
        }
    }

    /**
     * Replies to the command sender.
     * If DM, sends a DM. If Post, sends a comment.
     * @param content Text or MessageOptions
     */
    public async reply(content: string | MessageOptions) {
        if (this.type === "dm" && this.dm) {
            return this.dm.reply(content);
        } else if (this.type === "post" && this.post) {
            return this.post.reply(content);
        }
    }
}
