import test from "node:test";
import assert from "node:assert/strict";
import { SAMPLE, explainReceipt, formatUnits } from "../core.mjs";
test("uses Transfer event parties, not outer bundler address", () => {
  const d = explainReceipt({ ...SAMPLE, from: "bundler" });
  assert.equal(d.transfers[0].sender, "0x" + "1".repeat(40));
  assert.equal(d.transfers[0].amount, "25.500000");
});
test("handles pending, reverted and unrelated tokens", () => {
  assert.equal(explainReceipt(null).status, "not-found-or-pending");
  assert.equal(explainReceipt({ ...SAMPLE, status: "0x0" }).status, "reverted");
  assert.equal(
    explainReceipt({ status: "0x1", logs: [{ address: "other" }] }).transfers
      .length,
    0,
  );
});
test("keeps large USDC values exact and rejects malformed logs", () => {
  assert.equal(
    formatUnits("9007199254740993000001"),
    "9007199254740993.000001",
  );
  assert.throws(() =>
    explainReceipt({
      status: "0x1",
      logs: [{ ...SAMPLE.logs[0], data: "0xbad" }],
    }),
  );
});

test("live reader validates Base chain before decoding a receipt", async () => {
  const { readBaseReceipt } = await import("../core.mjs");
  const methods = [];
  const fake = async (_, options) => {
    const method = JSON.parse(options.body).method;
    methods.push(method);
    return {
      ok: true,
      json: async () => ({
        result: method === "eth_chainId" ? "0x2105" : SAMPLE,
      }),
    };
  };
  const d = await readBaseReceipt("0x" + "a".repeat(64), fake);
  assert.equal(d.mode, "live-read-only");
  assert.deepEqual(methods, ["eth_chainId", "eth_getTransactionReceipt"]);
  await assert.rejects(
    readBaseReceipt("0x" + "a".repeat(64), async () => ({
      ok: true,
      json: async () => ({ result: "0x1" }),
    })),
    /not Base/,
  );
});
