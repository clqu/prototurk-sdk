import { Base } from "./Base";
import { Client } from "../client/Client";
import type { AuthorData, MessageOptions } from "./Post";

export interface DMConversationLastMessage {
    text: string;
    fromBot: boolean;
}

export interface DMConversationData {
    id: string;
    peer: AuthorData;
    lastMessageAt: string;
    lastMessage: DMConversationLastMessage;
}

export class DMConversation extends Base {
    public id: string;
    public peer: AuthorData;
    public lastMessageAt: Date;
    public lastMessage: DMConversationLastMessage;

    constructor(client: Client, data: DMConversationData) {
        super(client);
        this.id = data.id;
        this.peer = data.peer;
        this.lastMessageAt = new Date(data.lastMessageAt);
        this.lastMessage = data.lastMessage;
    }

    /**
     * Fetches messages in this conversation.
     */
    public async fetchMessages(options?: { limit?: number; cursor?: string }) {
        return this.client.dms.fetchMessages(this.id, options);
    }

    /**
     * Sends a message in this conversation.
     * @param content The message text or options.
     */
    public async send(content: string | MessageOptions) {
        return this.client.dms.createMessage(this.id, content);
    }
}
