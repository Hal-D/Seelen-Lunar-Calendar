import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { Solar } from "lunar-javascript";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "mockup");
mkdirSync(outDir, { recursive: true });

// 国务院通知：https://www.gov.cn/zhengce/content/202511/content_7047090.htm
const REST_DAYS = new Map([
  ...dateRange("2026-01-01", "2026-01-03").map((d) => [d, "元旦"]),
  ...dateRange("2026-02-15", "2026-02-23").map((d) => [d, "春节"]),
  ...dateRange("2026-04-04", "2026-04-06").map((d) => [d, "清明"]),
  ...dateRange("2026-05-01", "2026-05-05").map((d) => [d, "劳动节"]),
  ...dateRange("2026-06-19", "2026-06-21").map((d) => [d, "端午"]),
  ...dateRange("2026-09-25", "2026-09-27").map((d) => [d, "中秋"]),
  ...dateRange("2026-10-01", "2026-10-07").map((d) => [d, "国庆"]),
]);
const WORK_DAYS = new Set([
  "2026-01-04",
  "2026-02-14",
  "2026-02-28",
  "2026-05-09",
  "2026-09-20",
  "2026-10-10",
]);

// 格子里只替换常见节日，避免冷僻节日占满日历
const FESTIVAL_ALLOW = new Set([
  "除夕",
  "春节",
  "元宵节",
  "龙抬头",
  "上巳节",
  "寒食节",
  "清明节",
  "清明",
  "端午节",
  "端午",
  "七夕节",
  "七夕",
  "中元节",
  "中秋节",
  "中秋",
  "重阳节",
  "重阳",
  "寒衣节",
  "下元节",
  "腊八节",
  "腊八",
  "小年",
  "祭灶日",
]);

function pad(n) {
  return String(n).padStart(2, "0");
}
function iso(y, m, d) {
  return `${y}-${pad(m)}-${pad(d)}`;
}
function parseIso(s) {
  const [y, m, d] = s.split("-").map(Number);
  return { y, m, d };
}
function dateRange(start, end) {
  const out = [];
  let cur = new Date(start + "T12:00:00");
  const last = new Date(end + "T12:00:00");
  while (cur <= last) {
    out.push(iso(cur.getFullYear(), cur.getMonth() + 1, cur.getDate()));
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}
function addDays(y, m, d, n) {
  const dt = new Date(y, m - 1, d + n);
  return { y: dt.getFullYear(), m: dt.getMonth() + 1, d: dt.getDate() };
}
function daysBetween(a, b) {
  const da = new Date(a.y, a.m - 1, a.d);
  const db = new Date(b.y, b.m - 1, b.d);
  return Math.round((db - da) / 86400000);
}

function monthName(lunar) {
  const leap = lunar.getMonth() < 0 || lunar.toString().includes("闰") || lunar.getMonthInChinese().startsWith("闰");
  // lunar-javascript: negative month means leap; getMonthInChinese already includes 闰 when leaped
  const raw = lunar.getMonthInChinese(); // 正 / 二 / 十 / 冬 / 腊 / 闰五 ...
  if (raw.endsWith("月")) return raw;
  return raw + "月";
}

function pickFestival(lunar) {
  const names = [...lunar.getFestivals(), ...lunar.getOtherFestivals()];
  return names.find((n) => FESTIVAL_ALLOW.has(n)) || "";
}

function dayInfo(y, m, d) {
  const solar = Solar.fromYmd(y, m, d);
  const lunar = solar.getLunar();
  const key = iso(y, m, d);
  const jieqi = lunar.getJieQi() || "";
  const festival = pickFestival(lunar);
  const dayCn = lunar.getDayInChinese();
  const monthCn = monthName(lunar);
  let labelKind = "lunar";
  let label = dayCn;
  if (festival) {
    label = festival.replace(/节$/, "");
    // keep short but recognizable: 元宵/端午/中秋/除夕/春节/腊八/寒衣/下元/祭灶/清明
    if (festival === "元宵节") label = "元宵";
    else if (festival === "端午节") label = "端午";
    else if (festival === "中秋节") label = "中秋";
    else if (festival === "重阳节") label = "重阳";
    else if (festival === "腊八节") label = "腊八";
    else if (festival === "寒衣节") label = "寒衣";
    else if (festival === "下元节") label = "下元";
    else if (festival === "祭灶日") label = "祭灶";
    else if (festival === "清明节") label = "清明";
    else if (festival === "春节") label = "春节";
    else if (festival === "除夕") label = "除夕";
    else label = festival.length > 3 ? festival.slice(0, 2) : festival;
    labelKind = "festival";
  } else if (jieqi) {
    label = jieqi;
    labelKind = "jieqi";
  } else if (dayCn === "初一") {
    label = monthCn;
    labelKind = "month";
  }
  return {
    y,
    m,
    d,
    key,
    weekday: solar.getWeek(),
    label,
    labelKind,
    dayCn,
    monthCn,
    ganZhiYear: lunar.getYearInGanZhi(),
    fullLunar: `${lunar.getYearInGanZhi()}年 ${monthCn}${dayCn}`,
    jieqi,
    festival,
    badge: WORK_DAYS.has(key) ? "班" : REST_DAYS.has(key) ? "休" : "",
  };
}

function nextEvent(from) {
  for (let i = 1; i <= 60; i++) {
    const n = addDays(from.y, from.m, from.d, i);
    const info = dayInfo(n.y, n.m, n.d);
    const name = info.festival
      ? info.festival.replace(/节$/, "").replace(/日$/, "")
      : info.jieqi;
    if (name) {
      return { name, days: i, date: info.key };
    }
  }
  return null;
}

function buildMonth(year, month, selected) {
  const first = Solar.fromYmd(year, month, 1);
  // Monday-start: JS getWeek 0=Sun ... 6=Sat. Monday index 0.
  const week = first.getWeek(); // 0 Sun
  const offset = week === 0 ? 6 : week - 1;
  const start = addDays(year, month, 1, -offset);
  const daysInMonth = new Date(year, month, 0).getDate();
  const lastDow = Solar.fromYmd(year, month, daysInMonth).getWeek();
  const endPad = lastDow === 0 ? 0 : 7 - lastDow; // lastDow 0 Sun already end
  // If last day is Sunday (0), the week is complete (Mon-Sun). endPad 0.
  // If last day is Saturday (6), need 1 Sunday.
  const total = offset + daysInMonth + endPad;
  const weeks = [];
  for (let i = 0; i < total; i++) {
    const cur = addDays(start.y, start.m, start.d, i);
    const info = dayInfo(cur.y, cur.m, cur.d);
    const isOff = cur.m !== month;
    const isSelected = cur.y === selected.y && cur.m === selected.m && cur.d === selected.d;
    const isToday = cur.y === 2026 && cur.m === 11 && cur.d === 26;
    weeks.push({ ...info, isOff, isSelected, isToday });
  }
  const sel = dayInfo(selected.y, selected.m, selected.d);
  const upcoming = nextEvent(selected);
  return {
    year,
    month,
    title: `${["正","二","三","四","五","六","七","八","九","十","十一","十二"][month - 1]}月 ${year}`.replace("正","一"),
    titleText: `${["一","二","三","四","五","六","七","八","九","十","十一","十二"][month - 1]}月 ${year}`,
    days: weeks,
    footerLunar: sel.fullLunar,
    footerNext: upcoming
      ? upcoming.days === 1
        ? `距${upcoming.name}还有 1 天`
        : `距${upcoming.name}还有 ${upcoming.days} 天`
      : "",
  };
}

const months = {
  nov: buildMonth(2026, 11, { y: 2026, m: 11, d: 26 }),
  feb: buildMonth(2026, 2, { y: 2026, m: 2, d: 17 }),
};

console.log("NOV footer", months.nov.footerLunar, months.nov.footerNext, "days", months.nov.days.length);
console.log("FEB footer", months.feb.footerLunar, months.feb.footerNext, "days", months.feb.days.length);
console.log(
  "NOV highlights",
  months.nov.days.filter((d) => d.labelKind !== "lunar" || d.badge || d.isToday).map((d) => `${d.key} ${d.label} ${d.labelKind} ${d.badge}`)
);
console.log(
  "FEB highlights",
  months.feb.days.filter((d) => d.labelKind !== "lunar" || d.badge).map((d) => `${d.key} ${d.label} ${d.labelKind} ${d.badge}`)
);

function renderCell(day) {
  const cls = [
    "cell",
    day.isOff ? "off" : "",
    day.isToday ? "today" : "",
    day.isSelected ? "selected" : "",
    day.labelKind === "festival" ? "is-festival" : "",
    day.labelKind === "jieqi" ? "is-jieqi" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const badge = day.badge
    ? `<span class="badge badge-${day.badge === "休" ? "rest" : "work"}">${day.badge}</span>`
    : "";
  return `<button class="${cls}" type="button" tabindex="-1">${badge}<span class="num">${day.d}</span><span class="sub">${day.label}</span></button>`;
}

function renderPopup(data) {
  const weeks = chunk(data.days, 7)
    .map((week) => `<div class="calendar-week">${week.map(renderCell).join("")}</div>`)
    .join("");

  return `<div class="slu-std-popover calendar-popup">
    <div class="calendar">
      <div class="calendar-header">
        <span class="calendar-date">${data.titleText}</span>
        <div class="calendar-actions">
          <button class="calendar-navigator" data-skin="transparent" type="button" aria-label="上一月">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M10.25 3.25 5.75 8l4.5 4.75" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <button class="calendar-navigator" data-skin="transparent" type="button" aria-label="今天">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.75 7.25 8 2.75l5.25 4.5M4.25 6.75V13h7.5V6.75" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <button class="calendar-navigator" data-skin="transparent" type="button" aria-label="下一月">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5.75 3.25 10.25 8l-4.5 4.75" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
      </div>
      <div class="calendar-month-view">
        <div class="calendar-weekdays">${["一","二","三","四","五","六","日"].map((w) => `<div class="calendar-weekday">${w}</div>`).join("")}</div>
        <div class="calendar-days">${weeks}</div>
      </div>
      <div class="calendar-footer">
        <span class="footer-lunar">${data.footerLunar}</span>
        <span class="footer-next">${data.footerNext}</span>
      </div>
    </div>
  </div>`;
}

function chunk(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

const css = `
:root {
  color-scheme: dark;
  --color-gray-25: oklch(18% 0 0);
  --color-gray-50: oklch(21% 0 0);
  --color-gray-75: oklch(24% 0 0);
  --color-gray-100: oklch(27% 0 0);
  --color-gray-200: oklch(36% 0 0);
  --color-gray-300: oklch(45% 0 0);
  --color-gray-400: oklch(54% 0 0);
  --color-gray-500: oklch(63% 0 0);
  --color-gray-600: oklch(72% 0 0);
  --color-gray-700: oklch(79% 0 0);
  --color-gray-800: oklch(86% 0 0);
  --color-gray-900: oklch(92% 0 0);
  --slu-std-fg-color: var(--color-gray-900);
  --slu-std-fg-secondary-color: var(--color-gray-700);
  --slu-std-fg-muted-color: var(--color-gray-500);
  --slu-std-bg-color: var(--color-gray-50);
  --slu-std-ui-color: #0a84ff;
  --slu-std-ui-fg-color: #ffffff;
  --slu-std-ui-hover-overlay: color-mix(in srgb, #0a84ff 20%, transparent);
  --radius-xs: 4px;
  --radius-s: 6px;
  --radius-m: 10px;
  --spacing-2xs: 4px;
  --spacing-xs: 8px;
  --spacing-s: 12px;
  --spacing-m: 16px;
  --shadow-m: 0 8px 28px rgba(0,0,0,.45), 0 0 0 1px rgba(255,255,255,.06);
  --festival: #e8a35a;
  --jieqi: #6ec8c0;
  --rest: #ff6b6b;
  --work: #c9b37a;
  font-family: "Noto Sans CJK SC", "Noto Sans CJK SC Regular", "Noto Sans SC", "Source Han Sans SC", sans-serif;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  background: #0d0d0d;
  color: var(--slu-std-fg-color);
  font-family: "Noto Sans CJK SC", "Noto Sans SC", sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
button { font: inherit; color: inherit; background: none; border: 0; cursor: default; }
.stage {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 36px;
  min-height: 100vh;
  background:
    radial-gradient(1200px 600px at 50% 0%, #1a1a1a 0%, #0d0d0d 60%);
}

.slu-std-popover {
  width: 384px;
  padding: 10px 10px 8px;
  background: var(--slu-std-bg-color);
  border-radius: var(--radius-m);
  box-shadow: var(--shadow-m);
  font-size: 13px;
}

.calendar { display: flex; flex-direction: column; user-select: none; }
.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding: 0 4px;
}
.calendar-date {
  font-weight: 700;
  font-size: 15px;
  letter-spacing: 0.02em;
  padding: 4px 6px;
  line-height: 1.2;
}
.calendar-actions { display: flex; gap: 2px; }
.calendar-navigator {
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-s);
  color: var(--slu-std-fg-color);
  opacity: 0.92;
}
.calendar-weekdays, .calendar-week {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}
.calendar-weekdays { margin-bottom: 2px; }
.calendar-weekday {
  font-weight: 600;
  font-size: 12px;
  padding: 6px 0 4px;
  color: var(--slu-std-fg-secondary-color);
  text-align: center;
}
.calendar-days { display: flex; flex-direction: column; gap: 4px; }
.cell {
  position: relative;
  height: 54px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px 2px 5px;
  border-radius: var(--radius-s);
  gap: 2px;
  line-height: 1;
}
.cell .num {
  font-size: 14px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.cell .sub {
  font-size: 10px;
  color: var(--slu-std-fg-muted-color);
  margin-top: 1px;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cell.is-festival .sub { color: var(--festival); font-weight: 600; }
.cell.is-jieqi .sub { color: var(--jieqi); font-weight: 600; }
.cell.off { color: var(--slu-std-fg-muted-color); }
.cell.off .sub { opacity: 0.85; }
.cell.today .num { font-weight: 700; }
.cell.selected {
  background: var(--slu-std-ui-color);
  color: var(--slu-std-ui-fg-color);
  font-weight: 600;
}
.cell.selected .sub { color: rgba(255,255,255,0.92); font-weight: 600; }
.cell.selected.is-festival .sub,
.cell.selected.is-jieqi .sub { color: #fff4d6; }

.badge {
  position: absolute;
  top: 3px;
  right: 3px;
  font-size: 8px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0;
  padding: 1px 3px;
  border-radius: 3px;
}
.badge-rest { color: #ff9b9b; background: rgba(255, 80, 80, 0.16); }
.badge-work { color: #e6d09a; background: rgba(201, 179, 122, 0.16); }
.cell.selected .badge-rest { color: #ffe0e0; background: rgba(255,255,255,0.16); }
.cell.selected .badge-work { color: #fff3c8; background: rgba(255,255,255,0.16); }

.calendar-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
  padding: 7px 6px 2px;
  border-top: 1px solid oklch(36% 0 0 / 0.7);
  font-size: 11px;
  color: var(--slu-std-fg-secondary-color);
  line-height: 1.3;
}
.footer-lunar { font-weight: 600; color: var(--slu-std-fg-color); }
.footer-next { color: var(--slu-std-fg-muted-color); white-space: nowrap; }
`;

function page(data) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <title>${data.titleText}</title>
  <style>${css}</style>
</head>
<body>
  <div class="stage">${renderPopup(data)}</div>
</body>
</html>`;
}

const novHtml = join(outDir, "november-2026.html");
const febHtml = join(outDir, "february-2026.html");
writeFileSync(novHtml, page(months.nov));
writeFileSync(febHtml, page(months.feb));

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "shell",
  args: [
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--font-render-hinting=none",
    "--hide-scrollbars",
  ],
});

async function shot(htmlPath, pngPath) {
  const p = await browser.newPage();
  await p.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
  await p.setViewport({ width: 520, height: 780, deviceScaleFactor: 2 });
  await p.goto("file://" + htmlPath, { waitUntil: "networkidle0" });
  await p.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 200));
  const el = await p.$(".slu-std-popover");
  await el.screenshot({ path: pngPath, type: "png" });
  await p.close();
  console.log("wrote", pngPath);
}

await shot(novHtml, join(outDir, "calendar-2026-11.png"));
await shot(febHtml, join(outDir, "calendar-2026-02.png"));
await browser.close();
