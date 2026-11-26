import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { indexHolidays } from "../src/holidays.js";
import { buildMonthGrid, dayInfo, footerNextText, monthTitle } from "../src/calendar-model.js";

const holidays = indexHolidays(
  JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../holidays.json"), "utf8")),
);

test("2026-11-26 is 丙午年 十月十八 and 11 days to 大雪", () => {
  const info = dayInfo({ y: 2026, m: 11, d: 26 }, holidays);
  assert.equal(info.fullLunar, "丙午年 十月十八");
  assert.equal(info.label, "十八");
  assert.equal(info.badge, "");
  assert.equal(footerNextText({ y: 2026, m: 11, d: 26 }, holidays, "zh-CN"), "距大雪还有 11 天");
});

test("November 2026 grid starts Monday 26 Oct and marks solar terms / festivals", () => {
  const days = buildMonthGrid(2026, 11, "Monday", holidays, { y: 2026, m: 11, d: 26 }, { y: 2026, m: 11, d: 26 });
  assert.equal(days.length, 42);
  assert.equal(days[0].key, "2026-10-26");
  assert.equal(days[0].isOff, true);
  const byKey = Object.fromEntries(days.map((d) => [d.key, d]));
  assert.equal(byKey["2026-11-07"].label, "立冬");
  assert.equal(byKey["2026-11-07"].labelKind, "jieqi");
  assert.equal(byKey["2026-11-09"].label, "寒衣");
  assert.equal(byKey["2026-11-22"].label, "小雪");
  assert.equal(byKey["2026-11-23"].label, "下元");
  assert.equal(byKey["2026-11-26"].isToday, true);
  assert.equal(byKey["2026-11-26"].isSelected, true);
  assert.equal(monthTitle(2026, 11, "zh-CN"), "十一月 2026");
});

test("2026 Spring Festival official rest/work and lunar festival days", () => {
  const days = buildMonthGrid(2026, 2, "Monday", holidays, { y: 2026, m: 2, d: 17 }, { y: 2026, m: 11, d: 26 });
  const byKey = Object.fromEntries(days.map((d) => [d.key, d]));
  assert.equal(byKey["2026-02-14"].badge, "班");
  assert.equal(byKey["2026-02-15"].badge, "休");
  assert.equal(byKey["2026-02-16"].label, "除夕");
  assert.equal(byKey["2026-02-16"].badge, "休");
  assert.equal(byKey["2026-02-17"].label, "春节");
  assert.equal(byKey["2026-02-17"].fullLunar, "丙午年 正月初一");
  assert.equal(byKey["2026-02-17"].badge, "休");
  assert.equal(byKey["2026-02-17"].isSelected, true);
  assert.equal(byKey["2026-02-17"].isToday, false);
  assert.equal(byKey["2026-02-18"].label, "雨水");
  assert.equal(byKey["2026-02-18"].badge, "休");
  assert.equal(byKey["2026-02-23"].badge, "休");
  assert.equal(byKey["2026-02-24"].badge, "");
  assert.equal(byKey["2026-02-28"].badge, "班");
  assert.equal(byKey["2026-01-26"].label, "腊八");
  assert.equal(footerNextText({ y: 2026, m: 2, d: 17 }, holidays, "zh-CN"), "距雨水还有 1 天");
});

test("2026 National Day rest and makeup workdays", () => {
  assert.equal(dayInfo({ y: 2026, m: 10, d: 1 }, holidays).badge, "休");
  assert.equal(dayInfo({ y: 2026, m: 10, d: 7 }, holidays).badge, "休");
  assert.equal(dayInfo({ y: 2026, m: 10, d: 8 }, holidays).badge, "");
  assert.equal(dayInfo({ y: 2026, m: 10, d: 10 }, holidays).badge, "班");
  assert.equal(dayInfo({ y: 2026, m: 9, d: 20 }, holidays).badge, "班");
  assert.equal(dayInfo({ y: 2026, m: 9, d: 25 }, holidays).badge, "休");
});

test("2027 Spring Festival official rest/work from the State Council notice", () => {
  const days = buildMonthGrid(2027, 2, "Monday", holidays, { y: 2027, m: 2, d: 6 }, { y: 2027, m: 2, d: 6 });
  const byKey = Object.fromEntries(days.map((d) => [d.key, d]));
  assert.equal(byKey["2027-02-04"].badge, "");
  assert.equal(byKey["2027-02-05"].badge, "休");
  assert.equal(byKey["2027-02-05"].label, "除夕");
  assert.equal(byKey["2027-02-06"].badge, "休");
  assert.equal(byKey["2027-02-06"].label, "春节");
  assert.equal(byKey["2027-02-06"].isToday, true);
  assert.equal(byKey["2027-02-13"].badge, "休");
  assert.equal(byKey["2027-02-14"].badge, "班");
  assert.equal(dayInfo({ y: 2027, m: 1, d: 31 }, holidays).badge, "班");
});

test("2027 Qingming, Labour Day, Duanwu, Mid-Autumn and National Day", () => {
  assert.equal(dayInfo({ y: 2027, m: 1, d: 1 }, holidays).badge, "休");
  assert.equal(dayInfo({ y: 2027, m: 1, d: 3 }, holidays).badge, "休");
  assert.equal(dayInfo({ y: 2027, m: 4, d: 3 }, holidays).badge, "休");
  assert.equal(dayInfo({ y: 2027, m: 4, d: 5 }, holidays).badge, "休");
  assert.equal(dayInfo({ y: 2027, m: 5, d: 1 }, holidays).badge, "休");
  assert.equal(dayInfo({ y: 2027, m: 5, d: 5 }, holidays).badge, "休");
  assert.equal(dayInfo({ y: 2027, m: 5, d: 8 }, holidays).badge, "班");
  assert.equal(dayInfo({ y: 2027, m: 6, d: 9 }, holidays).badge, "休");
  assert.equal(dayInfo({ y: 2027, m: 9, d: 15 }, holidays).badge, "休");
  assert.equal(dayInfo({ y: 2027, m: 9, d: 26 }, holidays).badge, "班");
  assert.equal(dayInfo({ y: 2027, m: 10, d: 1 }, holidays).badge, "休");
  assert.equal(dayInfo({ y: 2027, m: 10, d: 7 }, holidays).badge, "休");
  assert.equal(dayInfo({ y: 2027, m: 10, d: 8 }, holidays).badge, "");
  assert.equal(dayInfo({ y: 2027, m: 10, d: 9 }, holidays).badge, "班");
});
