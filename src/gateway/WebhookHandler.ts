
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
     * @param rawBody The raw text body of the webhook request (or parsed JSON object).
     * @param signatureHeader The `X-Prototurk-Signature` header value (`t=<unix>,v1=<hex>`).
     */
    public async handleRequest(
        rawBody: string | object,
        signatureHeader: string | undefined,
    ): Promise<boolean> {
        if (!signatureHeader || typeof signatureHeader !== "string") return false;

        const parts = signatureHeader.split(",");
        let timestamp = "";
        let signature = "";

        for (const part of parts) {
            if (part.startsWith("t=")) timestamp = part.slice(2);
            if (part.startsWith("v1=")) signature = part.slice(3);
        }

        if (!timestamp || !signature) return false;

        let bodyText = "";
        if (typeof rawBody === "string") {
            bodyText = rawBody;
        } else if (rawBody && typeof rawBody === "object") {
            // Fallback for frameworks like Elysia that auto-parse JSON bodies.
            bodyText = JSON.stringify(rawBody);
        } else {
            return false;
        }

        const payloadToSign = `${timestamp}.${bodyText}`;

        try {
            const encoder = new TextEncoder();
            const key = await globalThis.crypto.subtle.importKey(
                "raw",
                encoder.encode(this.secret),
                { name: "HMAC", hash: "SHA-256" },
                false,
                ["verify"],
            );

            const signatureBytes = new Uint8Array(
                signature.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || [],
            );

            const isVerified = await globalThis.crypto.subtle.verify(
                "HMAC",
                key,
                signatureBytes,
                encoder.encode(payloadToSign),
            );

            if (isVerified) {
                let parsedBody: any;
                if (typeof rawBody === "string") {
                    parsedBody = JSON.parse(rawBody);
                } else {
                    parsedBody = rawBody;
                }

                if (parsedBody.events && Array.isArray(parsedBody.events)) {
                    this.client.poller
                        .processEvents(parsedBody.events as EventData[], parsedBody.cursor)
                        .catch((err) => {
                            console.error("Webhook event processing error:", err);
                        });
                }
                return true;
            }
        } catch (err) {
            console.error("Webhook verification error:", err);
            return false;
        }

        return false;
    }
}
