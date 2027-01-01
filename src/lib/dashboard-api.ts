import { ApiError, apiFetch } from "@/lib/api";

export async function fetchFirstAvailable<T>(
    endpoints: string[],
    options?: RequestInit
): Promise<{ data: T; endpoint: string }> {
    let lastError: unknown = null;
    for (const endpoint of endpoints) {
        try {
            const res = await apiFetch<T>(endpoint, {
                cache: "no-store",
                ...options,
            });
            return { data: res.data, endpoint };
        } catch (err) {
            if (err instanceof ApiError && err.statusCode === 404) {
                lastError = err;
                continue;
            }
            throw err;
        }
    }
    throw lastError ?? new Error("Requested endpoint not found.");
}

export function extractArray<T>(input: unknown, keys: string[] = []): T[] {
    if (Array.isArray(input)) return input as T[];
    if (input && typeof input === "object") {
        const record = input as Record<string, unknown>;
        for (const key of [...keys, "items", "data", "results", "list"]) {
            if (Array.isArray(record[key])) return record[key] as T[];
        }
    }
    return [];
}
