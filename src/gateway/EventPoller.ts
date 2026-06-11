import { Client } from "../client/Client";
import { Endpoints, Events as ClientEvents } from "../util/Constants";
import { DMMessage } from "../structures/DMMessage";

export interface EventData {
    id: string;
    type: string;
    payload: any;
    createdAt: string;
}

export interface EventsResponse {
    events: EventData[];
    cursor: string | null;
}

export class EventPoller {
    public client: Client;
    private intervalId: ReturnType<typeof setInterval> | null = null;
    private since: string | null = null;
    private pollIntervalMs: number = 3000; // default to 3s
    private isPolling: boolean = false;
    private processedEvents = new Set<string>();

    constructor(client: Client) {
        this.client = client;
    }

    public async start() {
        if (this.intervalId) return;

        if (this.client.options.getEventSince) {
            try {
                const savedSince = await this.client.options.getEventSince();
                if (savedSince) {
                    this.since = savedSince;
                }
            } catch (err: any) {
                this.client.emit(
                    ClientEvents.ERROR,
                    err instanceof Error ? err : new Error(err?.toString()),
                );
            }
        }

        this.intervalId = setInterval(() => this.poll(), this.pollIntervalMs);
        this.poll(); // Trigger an immediate poll upon start
    }

    public stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    private async poll() {
        if (this.isPolling) return;
        this.isPolling = true;

        try {
            const query: Record<string, string> = {};
            if (this.since) {
                query.since = this.since;
            }

            const response = await this.client.rest.get<EventsResponse>(
                Endpoints.EVENTS,
                { query },
            );

            await this.processEvents(response.events, response.cursor!);
        } catch (err: any) {
            this.client.emit(
                ClientEvents.ERROR,
                err instanceof Error ? err : new Error(err?.toString()),
            );
        } finally {
            this.isPolling = false;
        }
    }

    public async processEvents(events: EventData[], cursor?: string) {
        let cursorUpdated = false;

        if (cursor && cursor !== this.since) {
            this.since = cursor;
            cursorUpdated = true;
        }

        for (const evt of events) {
            this.handleEvent(evt);
            // keep track of max cursor just in case cursor is missing but events exist
            if (this.since !== evt.id) {
                this.since = evt.id;
                cursorUpdated = true;
            }
        }

        if (cursorUpdated && this.client.options.saveEventSince && this.since) {
            try {
                await this.client.options.saveEventSince(this.since);
            } catch (err: any) {
                this.client.emit(
                    ClientEvents.ERROR,
                    err instanceof Error ? err : new Error(err?.toString()),
                );
            }
        }
    }

    public handleEvent(event: EventData) {
        if (this.processedEvents.has(event.id)) return;
        this.processedEvents.add(event.id);

        if (this.processedEvents.size > 1000) {
            const firstElement = this.processedEvents.values().next().value;
            if (firstElement) this.processedEvents.delete(firstElement);
        }

        switch (event.type) {
            case "dm.message": {
                const payload = event.payload;
                // payload: { conversationId, from: { userId, username, name }, excerpt }
                // Attempt to create a mock DMMessage to emit, or fetch full DM if needed.
                // For standard event emission, we can emit raw data or a partial DMMessage.
                const msg = new DMMessage(this.client, {
                    id: event.id, // we don't have the message ID in the payload unfortunately, using event ID as fallback
                    conversationId: payload.conversationId,
                    fromBot: payload.from.userId === this.client.user?.id,
                    authorUsername: payload.from.username,
                    text: payload.excerpt,
                    createdAt: event.createdAt,
                    replyToId: null,
                });
                this.client.emit(ClientEvents.DM_MESSAGE_CREATE, msg);
                break;
            }
            case "mention":
            case "comment":
            case "reply":
            case "follow":
            case "like":
            case "repost":
            case "quote":
                // Emit other events generically for now
                this.client.emit(
                    event.type as keyof import("./GatewayEvents").ClientEvents,
                    event.payload,
                );
                break;
            default:
                // Unknown event
                break;
        }
    }
}
