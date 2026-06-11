import { EventEmitter } from "events";
import { RESTManager } from "../rest/RESTManager";
import { Endpoints, Events, API_BASE_URL, DEV_API_BASE_URL } from "../util/Constants";
import { ClientUser, type ClientUserData } from "./ClientUser";
import { PostManager } from "../managers/PostManager";
import { UserManager } from "../managers/UserManager";
import { DMManager } from "../managers/DMManager";
import { UploadManager } from "../managers/UploadManager";
import { CommandManager } from "../managers/CommandManager";
import { EventPoller } from "../gateway/EventPoller";
import { type ClientEvents } from "../gateway/GatewayEvents";

export interface ClientOptions {
    /**
     * The token to use for authenticating requests.
     */
    token?: string;
    /**
     * Automatically start polling for events upon login. Default: true.
     */
    autoPoll?: boolean;
    /**
     * Whether events will be received via webhooks. Default: false.
     * If true, the automatic poller will not start upon login.
     */
    useWebhooks?: boolean;
    /**
     * Whether to use the development API endpoint (dev.prototurk.com). Default: false.
     */
    devMode?: boolean;
    /**
     * Function to save the last processed event cursor.
     */
    saveEventSince?: (cursor: string) => Promise<void> | void;
    /**
     * Function to retrieve the last processed event cursor on startup.
     */
    getEventSince?: () => Promise<string | null> | string | null;
    /**
     * The prefix for the command manager. If provided, commands will be available.
     * Default: "/"
     */
    commandPrefix?: string;
}

export declare interface Client {
    on<K extends keyof ClientEvents>(
        event: K | K[],
        listener: (...args: ClientEvents[K]) => void,
    ): this;
    on(
        event: string | symbol | (string | symbol)[],
        listener: (...args: any[]) => void,
    ): this;
    once<K extends keyof ClientEvents>(
        event: K | K[],
        listener: (...args: ClientEvents[K]) => void,
    ): this;
    once(
        event: string | symbol | (string | symbol)[],
        listener: (...args: any[]) => void,
    ): this;
    emit<K extends keyof ClientEvents>(
        event: K,
        ...args: ClientEvents[K]
    ): boolean;
    emit(event: string | symbol, ...args: any[]): boolean;
}

export class Client extends EventEmitter {
    public options: ClientOptions;
    public rest: RESTManager;
    public user: ClientUser | null;
    public posts: PostManager;
    public users: UserManager;
    public dms: DMManager;
    public uploads: UploadManager;
    public poller: EventPoller;
    public commands: CommandManager;

    constructor(options: ClientOptions = {}) {
        super();
        this.options = { autoPoll: true, useWebhooks: false, devMode: false, ...options };
        this.rest = new RESTManager({
            baseUrl: this.options.devMode ? DEV_API_BASE_URL : API_BASE_URL,
        });
        this.user = null;

        this.posts = new PostManager(this);
        this.users = new UserManager(this);
        this.dms = new DMManager(this);
        this.uploads = new UploadManager(this);
        this.poller = new EventPoller(this);
        this.commands = new CommandManager(this, this.options.commandPrefix || "/");

        if (this.options.token) {
            this.rest.setToken(this.options.token);
        }
    }

    /**
     * Override on to support array of events
     */
    public override on(
        event: string | symbol | (string | symbol)[],
        listener: (...args: any[]) => void,
    ): this {
        if (Array.isArray(event)) {
            for (const e of event) {
                super.on(e, listener);
            }
            return this;
        }
        return super.on(event, listener);
    }

    /**
     * Override once to support array of events
     */
    public override once(
        event: string | symbol | (string | symbol)[],
        listener: (...args: any[]) => void,
    ): this {
        if (Array.isArray(event)) {
            for (const e of event) {
                super.once(e, listener);
            }
            return this;
        }
        return super.once(event, listener);
    }

    /**
     * Fetch a post by ID
     */
    public async fetchPost(id: string) {
        return this.posts.fetch(id);
    }

    /**
     * Logs in to the Prototurk API, fetching the bot user profile.
     * If `autoPoll` is true, it starts listening to events.
     * @param token The token to use.
     */
    public async login(token?: string): Promise<string> {
        const loginToken = token || this.options.token;
        if (!loginToken) {
            throw new Error("TOKEN_MISSING: A token is required to login.");
        }

        this.options.token = loginToken;
        this.rest.setToken(loginToken);

        try {
            const userData = await this.rest.get<ClientUserData>(Endpoints.ME);
            this.user = new ClientUser(this, userData);

            this.emit(Events.READY);

            if (this.options.autoPoll && !this.options.useWebhooks) {
                this.poller.start();
            }

            return loginToken;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Disconnects the client, stopping any active polling.
     */
    public destroy() {
        this.poller.stop();
    }
}
