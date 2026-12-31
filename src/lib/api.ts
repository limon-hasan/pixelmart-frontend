import type { ApiResponse } from "@/types";

export class ApiError extends Error {
    statusCode: number;
    details?: unknown;

    constructor(message: string, statusCode: number, details?: unknown) {
        super(message);
        this.name = "ApiError";
        this.statusCode = statusCode;
        this.details = details;
    }
}

export function getApiBaseUrl(): string {
    if (typeof window !== "undefined") {
        return "/api/v1";
    }
    const backendUrl = (
        process.env.NEXT_PUBLIC_BACKEND_URL ||
        "https://pixelmart-backend-biez.onrender.com"
    ).replace(/\/$/, "");
    return `${backendUrl}/api/v1`;
}

export function buildQueryString(
    params: Record<string, string | number | boolean | null | undefined>
): string {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            search.set(key, String(value));
        }
    });
    const qs = search.toString();
    return qs ? `?${qs}` : "";
}

export async function apiFetch<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<ApiResponse<T>> {
    const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const url = `${getApiBaseUrl()}${path}`;

    const isFormData =
        typeof FormData !== "undefined" && options.body instanceof FormData;

    const headers = new Headers(options.headers);
    if (!isFormData && options.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(url, {
        ...options,
        headers,
        credentials: options.credentials ?? "include",
    });

    if (response.status === 204) {
        return {
            success: true,
            statusCode: 204,
            message: "No content",
            data: undefined as T,
        };
    }

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");

    let payload: Record<string, unknown> | null = null;
    if (isJson) {
        payload = (await response.json().catch(() => null)) as Record<
            string,
            unknown
        > | null;
    }

    if (!response.ok || (payload && payload.success === false)) {
        const message =
            (typeof payload?.message === "string" && payload.message) ||
            `Request failed with status ${response.status}`;
        throw new ApiError(
            message,
            response.status,
            payload?.errors ?? payload?.errorSources ?? payload?.issues
        );
    }

    if (!payload) {
        throw new ApiError("Unexpected non-JSON response from server", response.status);
    }

    return payload as unknown as ApiResponse<T>;
}
