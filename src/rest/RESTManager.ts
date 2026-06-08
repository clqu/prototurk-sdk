import { API_BASE_URL } from "../util/Constants";
import { APIError } from "./APIError";

export interface RequestOptions {
    method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
    body?: any;
    query?: Record<string, any>;
    headers?: Record<string, string>;
}

export class RESTManager {
    private token: string | null = null;

    public setToken(token: string) {
        this.token = token;
    }

    public getToken(): string | null {
        return this.token;
    }

    public async request<T = any>(
        endpoint: string,
        options: RequestOptions = {},
    ): Promise<T> {
        if (!this.token) {
            throw new Error("Token is not set");
        }

        const { method = "GET", body, query, headers = {} } = options;
        let url = `${API_BASE_URL}${endpoint}`;

        if (query) {
            const searchParams = new URLSearchParams();
            for (const [key, value] of Object.entries(query)) {
                if (value !== undefined && value !== null) {
                    searchParams.append(key, String(value));
                }
            }
            const queryString = searchParams.toString();
            if (queryString) {
                url += `?${queryString}`;
            }
        }

        const fetchOptions: RequestInit = {
            method,
            headers: {
                Authorization: `Bearer ${this.token}`,
                "Content-Type": "application/json",
                ...headers,
            },
        };

        if (body) {
            fetchOptions.body = JSON.stringify(body);
        }

        const response = await fetch(url, fetchOptions);
        let data: any;

        try {
            data = await response.json();
        } catch {
            data = null;
        }

        if (!response.ok) {
            const errorMessage = data?.error || response.statusText;
            const errorCode = data?.code || "UNKNOWN_ERROR";
            throw new APIError(errorMessage, errorCode, response.status);
        }

        return data as T;
    }

    public get<T>(endpoint: string, options?: Omit<RequestOptions, "method">) {
        return this.request<T>(endpoint, { method: "GET", ...options });
    }

    public post<T>(endpoint: string, options?: Omit<RequestOptions, "method">) {
        return this.request<T>(endpoint, { method: "POST", ...options });
    }

    public put<T>(endpoint: string, options?: Omit<RequestOptions, "method">) {
        return this.request<T>(endpoint, { method: "PUT", ...options });
    }

    public delete<T>(endpoint: string, options?: Omit<RequestOptions, "method">) {
        return this.request<T>(endpoint, { method: "DELETE", ...options });
    }
}
