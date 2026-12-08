export const USDC = "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913";
export const TRANSFER =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
export function formatUnits(units) {
  const n = BigInt(units);
  return (
    (n / 1000000n).toString() + "." + (n % 1000000n).toString().padStart(6, "0")
  );
}
export function explainReceipt(receipt) {
  if (!receipt)
    return {
      status: "not-found-or-pending",
      transfers: [],
      summary:
        "No mined receipt was returned. The hash may be pending, unknown, or on another network.",
    };
  if (!["0x0", "0x1"].includes(receipt.status))
    throw Error("Invalid receipt status");
  const transfers = (receipt.logs || [])
    .filter(
      (l) =>
        l.address?.toLowerCase() === USDC &&
        l.topics?.[0]?.toLowerCase() === TRANSFER,
    )
    .map((l) => {
      if (
        l.topics.length !== 3 ||
        !l.topics.slice(1).every((t) => /^0x0{24}[a-fA-F0-9]{40}$/.test(t)) ||
        !/^0x[a-fA-F0-9]{64}$/.test(l.data)
      )
        throw Error("Malformed USDC transfer event");
      return {
        sender: "0x" + l.topics[1].slice(-40),
        recipient: "0x" + l.topics[2].slice(-40),
        amount: formatUnits(l.data),
        currency: "USDC",
      };
    });
  return {
    network: "Base",
    status: receipt.status === "0x1" ? "confirmed" : "reverted",
    transfers,
    summary:
      receipt.status === "0x0"
        ? "The transaction reverted."
        : transfers.length
          ? `Confirmed receipt with ${transfers.length} native USDC transfer event(s).`
          : "Confirmed receipt with no native USDC transfer events. Other tokens are outside this demo.",
  };
}
export const SAMPLE = {
  status: "0x1",
  logs: [
    {
      address: USDC,
      topics: [
        TRANSFER,
        "0x" + "0".repeat(24) + "1".repeat(40),
        "0x" + "0".repeat(24) + "2".repeat(40),
      ],
      data: "0x" + 25500000n.toString(16).padStart(64, "0"),
    },
  ],
};

export async function readBaseReceipt(hash, request = fetch) {
  if (!/^0x[0-9a-fA-F]{64}$/.test(hash || "")) throw Error("Invalid hash");
  async function rpc(method, params) {
    const response = await request(
      process.env.BASE_RPC_URL || "https://mainnet.base.org",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok) throw Error("RPC unavailable");
    const data = await response.json();
    if (data.error || !Object.hasOwn(data, "result")) throw Error("RPC failed");
    return data.result;
  }
  if (BigInt(await rpc("eth_chainId", [])) !== 8453n)
    throw Error("RPC is not Base mainnet");
  return {
    ...explainReceipt(await rpc("eth_getTransactionReceipt", [hash])),
    hash,
    mode: "live-read-only",
  };
}
