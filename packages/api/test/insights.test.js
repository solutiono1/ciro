import assert from "node:assert/strict";
import test from "node:test";
import { sendUnsigned, startFixture } from "../support/fixture.js";

test("name availability prevents duplicate folded registrations", async (t) => {
  const fx = await startFixture();
  t.after(() => fx.stop());
  const owner = fx.accounts[1].address;
  const other = fx.accounts[2].address;

  let res = await fx.api("POST", "/v1/tx/register", { name: "Elena Rossi", address: owner });
  assert.equal(res.status, 200, JSON.stringify(res.json));
  await sendUnsigned(fx.signer(1), fx.publicClient, res.json);

  res = await fx.api("POST", "/v1/names/check", { name: "  elena   rossi! ", address: owner });
  assert.equal(res.status, 200, JSON.stringify(res.json));
  assert.equal(res.json.folded, "elena rossi");
  assert.equal(res.json.available, true);
  assert.equal(res.json.ownedByYou, true);

  res = await fx.api("POST", "/v1/names/check", { name: "Elena Rossi", address: other });
  assert.equal(res.status, 200, JSON.stringify(res.json));
  assert.equal(res.json.available, false);
  assert.equal(res.json.owner, owner);
  assert.ok(res.json.suggestions.length > 0);
  assert.equal(res.json.suggestions.some((name) => name.toLowerCase() === "elena rossi"), false);

  res = await fx.api("POST", "/v1/tx/register", { name: "Elena Rossi", address: other });
  assert.equal(res.status, 409, JSON.stringify(res.json));
  assert.equal(res.json.error, "name_taken");
  assert.ok(res.json.suggestions.length > 0);

});
