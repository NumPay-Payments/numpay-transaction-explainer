import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../http.mjs";
test("HTTP boundary rejects foreign origins, invalid JSON and unknown files", async () => {
  const app = createApp({
    "POST /api/check": async (body) => ({ value: body.value }),
  });
  await new Promise((r) => app.listen(0, "127.0.0.1", r));
  const url = "http://127.0.0.1:" + app.address().port;
  try {
    const ok = await fetch(url + "/api/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: "sample" }),
    });
    assert.deepEqual(await ok.json(), { value: "sample" });
    const foreign = await fetch(url + "/api/check", {
      method: "POST",
      headers: { Origin: "https://foreign.example.com" },
      body: "{}",
    });
    assert.equal(foreign.status, 403);
    assert.equal(
      (await fetch(url + "/api/check", { method: "POST", body: "bad-json" }))
        .status,
      400,
    );
    assert.equal((await fetch(url + "/.env")).status, 404);
    assert.equal((await fetch(url + "/core.mjs")).status, 404);
    assert.equal(
      (await fetch(url + "/")).headers.get("X-Content-Type-Options"),
      "nosniff",
    );
  } finally {
    app.closeAllConnections();
    await new Promise((r) => app.close(r));
  }
});
