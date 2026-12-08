import { start } from "./http.mjs";
import { explainReceipt, SAMPLE, readBaseReceipt } from "./core.mjs";
start({
  "POST /api/explain": async (body) =>
    body.sample === true
      ? { ...explainReceipt(SAMPLE), mode: "sample" }
      : readBaseReceipt(body.hash),
});
