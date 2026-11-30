import test from "node:test";
import assert from "node:assert/strict";
import { greetingForHour, localTimeLabel } from "../src/local-time.js";

test("uses a natural greeting for each part of the day", () => {
  assert.equal(greetingForHour(0), "Good morning");
  assert.equal(greetingForHour(11), "Good morning");
  assert.equal(greetingForHour(12), "Good afternoon");
  assert.equal(greetingForHour(16), "Good afternoon");
  assert.equal(greetingForHour(17), "Good evening");
  assert.equal(greetingForHour(23), "Good evening");
});

test("formats the supplied local timezone rather than UTC", () => {
  const date = new Date("2026-11-30T12:05:00Z");
  assert.match(localTimeLabel(date, "Africa/Lagos"), /1:05/);
});
