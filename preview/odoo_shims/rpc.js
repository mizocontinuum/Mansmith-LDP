let rpcId = 1;

export async function rpc(route, params = {}) {
    if (route === "/mansmith/api/inquiry") {
        return { ok: true, id: Date.now(), simulated: true, params };
    }
    if (route === "/mansmith/api/reservation") {
        return { ok: true, reference: `MS-${String(Date.now()).slice(-6)}`, simulated: true };
    }

    const response = await fetch(route, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            jsonrpc: "2.0",
            method: "call",
            params,
            id: rpcId++,
        }),
    });

    if (!response.ok) {
        throw new Error(`RPC request failed (${response.status})`);
    }
    const payload = await response.json();
    if (payload.error) {
        throw new Error(payload.error.message || "RPC error");
    }
    return payload.result;
}
