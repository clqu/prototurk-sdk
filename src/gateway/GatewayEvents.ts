import { DMMessage } from '../structures/DMMessage';

export interface EventActor {
  username: string;
  name: string;
  avatarUrl?: string | null;
  isBot?: boolean;
}

export interface GenericEventPayload {
  actor: EventActor;
  entityType: string;
  entityId: string;
  excerpt: string | null;
  postId: string | null;
  commentId: string | null;
}

export interface ClientEvents {
  ready: [];
  error: [error: Error];
  dmMessageCreate: [message: DMMessage];
  mention: [payload: GenericEventPayload];
  reply: [payload: GenericEventPayload];
  comment: [payload: GenericEventPayload];
  follow: [payload: GenericEventPayload];
  like: [payload: GenericEventPayload];
  repost: [payload: GenericEventPayload];
  quote: [payload: GenericEventPayload];
}
