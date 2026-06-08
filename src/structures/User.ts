import { Base } from './Base';
import { Client } from '../client/Client';

export interface ProfileCounts {
  followers: number;
  following: number;
  posts: number;
}

export interface UserData {
  username: string;
  name: string;
  avatarUrl: string | null;
  about?: string | null;
  websiteUrl?: string | null;
  isBot: boolean;
  createdAt?: string;
  counts?: ProfileCounts;
}

export class User extends Base {
  public username: string;
  public name: string;
  public avatarUrl: string | null;
  public about: string | null;
  public websiteUrl: string | null;
  public isBot: boolean;
  public createdAt: Date | null;
  public counts: ProfileCounts | null;

  constructor(client: Client, data: UserData) {
    super(client);
    this.username = data.username;
    this.name = data.name;
    this.avatarUrl = data.avatarUrl;
    this.about = data.about ?? null;
    this.websiteUrl = data.websiteUrl ?? null;
    this.isBot = data.isBot;
    this.createdAt = data.createdAt ? new Date(data.createdAt) : null;
    this.counts = data.counts ?? null;
  }

  /**
   * Fetches the user profile data.
   */
  public async fetch(): Promise<User> {
    return this.client.users.fetch(this.username);
  }
}
