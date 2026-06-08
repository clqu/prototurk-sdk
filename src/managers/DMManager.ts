import { Client } from "../client/Client";
import {
    DMConversation,
    type DMConversationData,
} from "../structures/DMConversation";
import { DMMessage, type DMMessageData } from "../structures/DMMessage";
import type { MessageOptions } from "../structures/Post";
import { Endpoints } from "../util/Constants";
import { Collection } from "../util/Collection";

export interface DMConversationListResponse {
    items: DMConversationData[];
    nextCursor: string | null;
}

export interface DMMessageListResponse {
    items: DMMessageData[];
    nextCursor: string | null;
}

export class DMManager {
    public readonly client: Client;
    public conversationsCache: Collection<string, DMConversation>;

    constructor(client: Client) {
        this.client = client;
        this.conversationsCache = new Collection<string, DMConversation>();
    }

    /**
     * List inbox conversations.
     */
    public async fetchConversations(options?: {
        limit?: number;
        cursor?: string;
    }): Promise<DMConversationListResponse> {
        const data = await this.client.rest.get<DMConversationListResponse>(
            Endpoints.DM_CONVERSATIONS,
            { query: options },
        );

        for (const convData of data.items) {
            const conv = new DMConversation(this.client, convData);
            this.conversationsCache.set(conv.id, conv);
        }

        return data;
    }

    /**
     * List messages in a DM conversation.
     */
    public async fetchMessages(
        conversationId: string,
        options?: { limit?: number; cursor?: string },
    ): Promise<DMMessageListResponse> {
        const data = await this.client.rest.get<DMMessageListResponse>(
            Endpoints.DM_MESSAGES.replace("{id}", conversationId),
            { query: options },
        );
        return data;
    }

    /**
     * Reply in an existing DM conversation.
     */
    public async createMessage(
        conversationId: string,
        content: string | MessageOptions,
    ): Promise<DMMessage> {
        const payload =
            typeof content === "string" ? { text: content } : content;
        const data = await this.client.rest.post<{
            id: string;
            conversationId: string;
            createdAt: string;
        }>(`${Endpoints.DM_CONVERSATIONS}/${conversationId}/messages`, {
            body: payload,
        });

        // Prototurk API CreateMessageResponse doesn't return the full message struct,
        // but we can try to return a constructed structure or we might need to fetch it.
        const message = new DMMessage(this.client, {
            id: data.id,
            conversationId: data.conversationId,
            createdAt: data.createdAt,
            text: payload.text || "", // text might be empty if only images are sent
            fromBot: true,
            authorUsername: this.client.user?.username || "unknown",
            replyToId: null,
            images: payload.imageKeys ? [] : [], // We don't have the full image struct here without a fetch
        });

        return message;
    }
}
