import { Client } from "../client/Client";
import { CommandMessage, type CommandType } from "./CommandMessage";

export interface CommandOptions {
    /**
     * The name of the command.
     */
    name: string;
    /**
     * A brief description of the command.
     */
    description?: string;
    /**
     * Alternative names for the command.
     */
    aliases?: string[];
    /**
     * Where the command can be executed. Defaults to "all".
     */
    type?: CommandType;
    /**
     * The function to execute when the command is called.
     */
    execute: (client: Client, message: CommandMessage, args: string[]) => any | Promise<any>;
}

export class Command {
    public name: string;
    public description: string;
    public aliases: string[];
    public type: CommandType;
    public execute: (client: Client, message: CommandMessage, args: string[]) => any | Promise<any>;

    constructor(options: CommandOptions) {
        this.name = options.name;
        this.description = options.description || "";
        this.aliases = options.aliases || [];
        this.type = options.type || "all";
        this.execute = options.execute;
    }
}
