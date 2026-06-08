import * as crypto from "crypto";
import { Client } from "../client/Client";
import { type EventData } from "./EventPoller";

export class WebhookHandler {
    public client: Client;
    private secret: string;

    constructor(client: Client, secret: string) {
        this.client = client;
        this.secret = secret;
    }

    /**
     * Verifies the webhook signature and processes the payload.
     * @param rawBody The raw text body of the webhook request.
     * @param signatureHeader The `X-Prototurk-Signature` header value (`t=<unix>,v1=<hex>`).
     */
    public handleRequest(rawBody: string, signatureHeader: string): boolean {
        const parts = signatureHeader.split(",");
        let timestamp = "";
        let signature = "";

        for (const part of parts) {
            if (part.startsWith("t=")) timestamp = part.slice(2);
            if (part.startsWith("v1=")) signature = part.slice(3);
        }

        if (!timestamp || !signature) return false;

        // Optional: check if timestamp is not too old to prevent replay attacks (e.g. 5 minutes)
        // const now = Math.floor(Date.now() / 1000);
        // if (now - parseInt(timestamp, 10) > 300) return false;

        const payloadToSign = `${timestamp}.${rawBody}`;
        const expectedSignature = crypto
            .createHmac("sha256", this.secret)
            .update(payloadToSign)
            .digest("hex");

        if (
            crypto.timingSafeEqual(
                Buffer.from(signature),
                Buffer.from(expectedSignature),
            )
        ) {
            try {
                const body = JSON.parse(rawBody);
                if (body.events && Array.isArray(body.events)) {
                    for (const evt of body.events) {
                        this.client.poller.handleEvent(evt as EventData);
                    }
                }
                return true;
            } catch {
                return false;
            }
        }

        return false;
    }
}
