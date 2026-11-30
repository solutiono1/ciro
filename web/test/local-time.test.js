import test from "node:test";
import assert from "node:assert/strict";
import { greetingForHour } from "../src/local-time.js";

test("uses a natural greeting for each part of the day", () => {
  assert.equal(greetingForHour(0), "Good morning");
  assert.equal(greetingForHour(11), "Good morning");
  assert.equal(greetingForHour(12), "Good afternoon");
  assert.equal(greetingForHour(16), "Good afternoon");
  assert.equal(greetingForHour(17), "Good evening");
  assert.equal(greetingForHour(23), "Good evening");
});
