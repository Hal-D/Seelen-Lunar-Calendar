import assert from "node:assert/strict";
import { test } from "node:test";
import bundled from "../holidays.json" with { type: "json" };
import { indexHolidays, mergeHolidayDocs, missingBundledYears } from "../src/holidays.js";
import { wheelMonthDelta } from "../src/render.js";

test("bundled holidays include official 2026 and 2027 years", () => {
  assert.ok(bundled.years["2026"]);
  assert.ok(bundled.years["2027"]);
  const { rest, work } = indexHolidays(bundled);
  assert.equal(rest.get("2027-02-05"), "春节");
  assert.equal(rest.get("2027-02-13"), "春节");
  assert.equal(work.get("2027-01-31"), "春节");
  assert.equal(work.get("2027-02-14"), "春节");
  assert.equal(work.get("2027-05-08"), "劳动节");
  assert.equal(work.get("2027-09-26"), "国庆");
  assert.equal(work.get("2027-10-09"), "国庆");
  assert.equal(rest.has("2027-02-14"), false);
});

test("user copy with only 2026 still receives bundled 2027", () => {
  const user = {
    years: {
      2026: {
        rest: [{ start: "2026-01-01", end: "2026-01-01", name: "自定义元旦" }],
        work: [],
      },
    },
  };
  assert.deepEqual(missingBundledYears(bundled, user), ["2027"]);
  const merged = mergeHolidayDocs(bundled, user);
  assert.equal(merged.years["2026"].rest[0].name, "自定义元旦");
  assert.equal(merged.years["2027"].rest[1].name, "春节");
  assert.deepEqual(missingBundledYears(bundled, merged), []);
});

test("default wheel down goes to previous month; reverse flips it", () => {
  assert.equal(wheelMonthDelta(100, false), -1);
  assert.equal(wheelMonthDelta(-100, false), 1);
  assert.equal(wheelMonthDelta(100, true), 1);
  assert.equal(wheelMonthDelta(-100, true), -1);
  assert.equal(wheelMonthDelta(0, false), 0);
});
