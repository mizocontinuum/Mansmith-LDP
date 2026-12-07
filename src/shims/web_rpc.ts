export async function rpc<T = unknown>(
    route: string,
    params: Record<string, unknown> = {}
): Promise<T> {
    const response = await fetch(route, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify(params),
    });

    if (!response.ok) {
        throw new Error(`RPC request failed (${response.status})`);
    }

    const data = await response.json();
    if (data && typeof data === "object" && "result" in data) {
        return data.result as T;
    }
    return data as T;
}
