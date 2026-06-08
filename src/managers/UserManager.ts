import { Client } from "../client/Client";
import { User, type UserData } from "../structures/User";
import { Endpoints } from "../util/Constants";
import { Collection } from "../util/Collection";

export class UserManager {
    public readonly client: Client;
    public cache: Collection<string, User>; // Keyed by username

    constructor(client: Client) {
        this.client = client;
        this.cache = new Collection<string, User>();
    }

    /**
     * Fetch a user profile by username.
     */
    public async fetch(username: string): Promise<User> {
        const data = await this.client.rest.get<{ profile: UserData }>(
            `${Endpoints.USERS}/${username}`,
        );
        const user = new User(this.client, data.profile);
        this.cache.set(user.username, user);
        return user;
    }
}
