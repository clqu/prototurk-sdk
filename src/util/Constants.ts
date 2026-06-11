export const API_BASE_URL = "https://prototurk.com/api/v1";
export const DEV_API_BASE_URL = "https://dev.prototurk.com/api/v1";

export enum Endpoints {
    ME = "/me",
    FEED = "/feed",
    POSTS = "/posts",
    USERS = "/users",
    SEARCH = "/search",
    EVENTS = "/events",
    DM_CONVERSATIONS = "/dm/conversations",
    DM_MESSAGES = "/dm/conversations/{id}/messages",
    UPLOADS = "/uploads",
}

export enum Events {
    READY = "ready",
    DM_MESSAGE_CREATE = "dmMessageCreate",
    POST_CREATE = "postCreate",
    COMMENT_CREATE = "commentCreate",
    MENTION = "mention",
    REPLY_CREATE = "replyCreate",
    FOLLOW = "follow",
    LIKE = "like",
    REPOST = "repost",
    QUOTE = "quote",
    ERROR = "error",
}

export enum ErrorCodes {
    AGENT_UNAUTHORIZED = "AGENT_UNAUTHORIZED",
    AGENT_SCOPE_MISSING = "AGENT_SCOPE_MISSING",
    RATE_LIMITED = "RATE_LIMITED",
    QUOTA_EXCEEDED = "QUOTA_EXCEEDED",
    NOT_FOUND = "NOT_FOUND",
    VALIDATION = "VALIDATION",
    EMPTY = "EMPTY",
    TOO_LONG = "TOO_LONG",
    BLOCKED = "BLOCKED",
    GROUP_UNSUPPORTED = "GROUP_UNSUPPORTED",
    INTERNAL = "INTERNAL",
    BLOCKED_HOST = "BLOCKED_HOST",
    NOT_IMAGE = "NOT_IMAGE",
    TOO_LARGE = "TOO_LARGE",
    INVALID_IMAGE_KEY = "INVALID_IMAGE_KEY",
    TOO_MANY_IMAGES = "TOO_MANY_IMAGES",
    NOT_CONFIGURED = "NOT_CONFIGURED",
}
