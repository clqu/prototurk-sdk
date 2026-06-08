import { Base } from "./Base";
import { Client } from "../client/Client";
import type { ImageData, MessageOptions } from "./Post";

export interface DMMessageData {
    id: string;
    conversationId: string;
    fromBot: boolean;
    authorUsername: string;
    text: string;
    images?: ImageData[];
    createdAt: string;
    replyToId: string | null;
}

export class DMMessage extends Base {
    public id: string;
    public conversationId: string;
    public fromBot: boolean;
    public authorUsername: string;
    public text: string;
    public images: ImageData[];
    public createdAt: Date;
    public replyToId: string | null;

    constructor(client: Client, data: DMMessageData) {
        super(client);
        this.id = data.id;
        this.conversationId = data.conversationId;
        this.fromBot = data.fromBot;
        this.authorUsername = data.authorUsername;
        this.text = data.text;
        this.images = data.images || [];
        this.createdAt = new Date(data.createdAt);
        this.replyToId = data.replyToId;
    }

    /**
     * Checks whether this message is a registered command.
     */
    public get isCommand(): boolean {
        return this.client.commands?.isCommand(this.text) || false;
    }

    /**
     * Reply to the conversation.
     * Note: The API does not have reply-to specific logic for DMs, it just sends a new message to the conversation.
     * @param content The text or message options (including imageKeys).
     */
    public async reply(content: string | MessageOptions) {
        return this.client.dms.createMessage(this.conversationId, content);
    }
}
