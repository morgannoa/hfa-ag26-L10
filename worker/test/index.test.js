import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const call = (path = "/", init = {}, cf) => {
  const req = new Request("https://api.example" + path, init);
  if (cf) Object.defineProperty(req, "cf", { value: cf });
  return worker.fetch(req);
};

test("GET / returns the JSON answer, readable from another origin", async () => {
  const res = await call("/", {}, { colo: "TLV" });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /application\/json; charset=utf-8/);
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.message, "שלום מהשרת של נועה!");
  assert.equal(body.datacenter, "TLV");
  assert.ok(Math.abs(Date.now() - Date.parse(body.time)) < 5000);
});

test("unknown path returns a JSON 404", async () => {
  const res = await call("/nope");
  assert.equal(res.status, 404);
  assert.equal((await res.json()).ok, false);
});

test("POST is rejected with 405", async () => {
  const res = await call("/", { method: "POST" });
  assert.equal(res.status, 405);
  assert.match(res.headers.get("allow"), /GET/);
});

test("OPTIONS preflight returns 204 with CORS headers", async () => {
  const res = await call("/", { method: "OPTIONS" });
  assert.equal(res.status, 204);
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
});
