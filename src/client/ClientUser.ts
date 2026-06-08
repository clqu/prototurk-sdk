import { Base } from '../structures/Base';
import { Client } from './Client';

export interface ClientUserData {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  isBot: boolean;
  app: {
    id: string;
  };
}

export class ClientUser extends Base {
  public id: string;
  public username: string;
  public name: string;
  public avatarUrl: string | null;
  public isBot: boolean;
  public appId: string;

  constructor(client: Client, data: ClientUserData) {
    super(client);
    this.id = data.id;
    this.username = data.username;
    this.name = data.name;
    this.avatarUrl = data.avatarUrl;
    this.isBot = data.isBot;
    this.appId = data.app.id;
  }
}
