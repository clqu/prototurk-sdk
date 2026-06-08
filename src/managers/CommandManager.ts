import * as fs from "fs";
import * as path from "path";
import { Client } from "../client/Client";
import { Command } from "../structures/Command";
import { DMMessage } from "../structures/DMMessage";
import { CommandMessage } from "../structures/CommandMessage";
import { type GenericEventPayload } from "../gateway/GatewayEvents";

export class CommandManager {
    public client: Client;
    public prefix: string;
    public commands: Map<string, Command>;
    public aliases: Map<string, string>;

    constructor(client: Client, prefix: string = "/") {
        this.client = client;
        this.prefix = prefix;
        this.commands = new Map();
        this.aliases = new Map();

        // Bind the handler and register it as an event listener.
        this.client.on("dmMessageCreate", this.handleDMMessage.bind(this));
        this.client.on(["mention", "reply", "comment"], this.handlePostEvent.bind(this));
    }

    /**
     * Registers a single command.
     * @param command The command instance to register.
     */
    public register(command: Command): this {
        this.commands.set(command.name, command);
        for (const alias of command.aliases) {
            this.aliases.set(alias, command.name);
        }
        return this;
    }

    /**
     * Checks if a given text corresponds to a registered command.
     * Takes mention prefixes into account.
     * @param text The text to check.
     */
    public isCommand(text: string): boolean {
        if (!text) return false;
        
        let normalizedText = text.trim();
        if (this.client.user?.username) {
            const mentionPrefix = `@${this.client.user.username}`;
            if (normalizedText.startsWith(mentionPrefix)) {
                normalizedText = normalizedText.slice(mentionPrefix.length).trim();
            }
        }
        
        if (!normalizedText.startsWith(this.prefix)) return false;
        
        const args = normalizedText.slice(this.prefix.length).trim().split(/ +/);
        const commandName = args.shift()?.toLowerCase();
        
        if (!commandName) return false;
        
        return this.commands.has(commandName) || this.aliases.has(commandName);
    }

    /**
     * Handles incoming DM messages.
     */
    private async handleDMMessage(message: DMMessage) {
        if (message.fromBot) return; // Do not respond to bots
        if (!message.text) return;

        const context = new CommandMessage(this.client, "dm", message);
        await this.executeCommand(context);
    }

    /**
     * Handles incoming post events like mentions and replies.
     */
    private async handlePostEvent(payload: GenericEventPayload) {
        if (payload.actor.isBot) return; // ignore bots
        if (!payload.excerpt) return;
        
        // Quick check using excerpt to avoid unnecessary API requests
        let excerpt = payload.excerpt.trim();
        if (this.client.user?.username) {
            const mentionPrefix = `@${this.client.user.username}`;
            if (excerpt.startsWith(mentionPrefix)) {
                excerpt = excerpt.slice(mentionPrefix.length).trim();
            }
        }
        if (!excerpt.startsWith(this.prefix)) return;

        const targetId = payload.commentId || payload.postId || (payload.entityType === "post" ? payload.entityId : null);
        if (!targetId) return;

        try {
            const post = await this.client.posts.fetch(targetId);
            const context = new CommandMessage(this.client, "post", post);
            await this.executeCommand(context);
        } catch (error) {
            console.error(`Error fetching post for command:`, error);
        }
    }

    /**
     * Executes the command from a CommandMessage context.
     * @param context The CommandMessage context.
     */
    private async executeCommand(context: CommandMessage) {
        let text = context.text.trim();

        // Strip mention if the context is a post
        if (context.type === "post" && this.client.user?.username) {
            const mentionPrefix = `@${this.client.user.username}`;
            if (text.startsWith(mentionPrefix)) {
                text = text.slice(mentionPrefix.length).trim();
            }
        }

        if (!text.startsWith(this.prefix)) return;

        const args = text.slice(this.prefix.length).trim().split(/ +/);
        const commandName = args.shift()?.toLowerCase();

        if (!commandName) return;

        // Resolve command by name or alias
        const command = this.commands.get(commandName) || this.commands.get(this.aliases.get(commandName) || "");

        if (!command) return;

        // Check command type support
        if (command.type !== "all" && command.type !== context.type) return;

        try {
            await command.execute(this.client, context, args);
        } catch (error) {
            console.error(`Error executing command ${command.name}:`, error);
        }
    }
}
