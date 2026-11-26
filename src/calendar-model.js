import { Solar } from "lunar-javascript";
import { addDays, compare, daysBetween, toIso } from "./holidays.js";

/** Well-known traditional festivals shown in cells. Obscure ones are omitted on purpose. */
export const FESTIVAL_ALLOW = new Set([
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

const FESTIVAL_SHORT = {
  元宵节: "元宵",
  端午节: "端午",
  中秋节: "中秋",
  重阳节: "重阳",
  腊八节: "腊八",
  寒衣节: "寒衣",
  下元节: "下元",
  祭灶日: "祭灶",
  清明节: "清明",
  春节: "春节",
  除夕: "除夕",
  中元节: "中元",
  七夕节: "七夕",
  寒食节: "寒食",
  龙抬头: "龙抬头",
  上巳节: "上巳",
  小年: "小年",
};

const WEEKDAY_OFFSET = { Sunday: 0, Monday: 1, Saturday: 6 };

const MONTH_TITLE_ZH = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"];
const MONTH_TITLE_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthTitle(year, month, lang) {
  if (isZh(lang)) return `${MONTH_TITLE_ZH[month - 1]}月 ${year}`;
  return `${MONTH_TITLE_EN[month - 1]} ${year}`;
}

export function weekdayLabels(lang, startOfWeek) {
  const zh = ["日", "一", "二", "三", "四", "五", "六"];
  const en = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const src = isZh(lang) ? zh : en;
  const start = WEEKDAY_OFFSET[startOfWeek] ?? 1;
  return Array.from({ length: 7 }, (_, i) => src[(start + i) % 7]);
}

export function isZh(lang) {
  return String(lang || "").toLowerCase().startsWith("zh");
}

export function lunarMonthName(lunar) {
  const raw = lunar.getMonthInChinese();
  return raw.endsWith("月") ? raw : `${raw}月`;
}

function pickFestival(lunar) {
  const names = [...lunar.getFestivals(), ...lunar.getOtherFestivals()];
  return names.find((n) => FESTIVAL_ALLOW.has(n)) || "";
}

/**
 * @param {{ y: number, m: number, d: number }} date
 * @param {{ rest: Map<string, string>, work: Map<string, string> }} holidays
 */
export function dayInfo(date, holidays) {
  const solar = Solar.fromYmd(date.y, date.m, date.d);
  const lunar = solar.getLunar();
  const key = toIso(date);
  const jieqi = lunar.getJieQi() || "";
  const festival = pickFestival(lunar);
  const dayCn = lunar.getDayInChinese();
  const monthCn = lunarMonthName(lunar);

  let labelKind = "lunar";
  let label = dayCn;
  if (festival) {
    label = FESTIVAL_SHORT[festival] || (festival.length > 3 ? festival.slice(0, 2) : festival);
    labelKind = "festival";
  } else if (jieqi) {
    label = jieqi;
    labelKind = "jieqi";
  } else if (dayCn === "初一") {
    label = monthCn;
    labelKind = "month";
  }

  let badge = "";
  if (holidays.work.has(key)) badge = "班";
  else if (holidays.rest.has(key)) badge = "休";

  return {
    ...date,
    key,
    weekday: solar.getWeek(),
    label,
    labelKind,
    dayCn,
    monthCn,
    fullLunar: `${lunar.getYearInGanZhi()}年 ${monthCn}${dayCn}`,
    jieqi,
    festival,
    badge,
  };
}

export function nextEvent(from, holidays) {
  for (let i = 1; i <= 60; i++) {
    const n = addDays(from, i);
    const info = dayInfo(n, holidays);
    const name = info.festival
      ? FESTIVAL_SHORT[info.festival] || info.festival.replace(/节$/, "").replace(/日$/, "")
      : info.jieqi;
    if (name) return { name, days: i, date: info.key };
  }
  return null;
}

export function footerNextText(from, holidays, lang) {
  const ev = nextEvent(from, holidays);
  if (!ev) return "";
  if (isZh(lang)) return ev.days === 1 ? `距${ev.name}还有 1 天` : `距${ev.name}还有 ${ev.days} 天`;
  return ev.days === 1 ? `1 day to ${ev.name}` : `${ev.days} days to ${ev.name}`;
}

/**
 * Monday/Sunday/Saturday-start month grid, including leading/trailing off-month days.
 */
export function buildMonthGrid(year, month, startOfWeek, holidays, selected, today) {
  const firstWeekday = Solar.fromYmd(year, month, 1).getWeek(); // 0 = Sunday
  const startDow = WEEKDAY_OFFSET[startOfWeek] ?? 1;
  const offset = (firstWeekday - startDow + 7) % 7;
  const start = addDays({ y: year, m: month, d: 1 }, -offset);
  const daysInMonth = new Date(year, month, 0).getDate();
  const lastWeekday = Solar.fromYmd(year, month, daysInMonth).getWeek();
  const endPad = (startDow + 6 - lastWeekday + 7) % 7;
  const total = offset + daysInMonth + endPad;

  const days = [];
  for (let i = 0; i < total; i++) {
    const cur = addDays(start, i);
    const info = dayInfo(cur, holidays);
    days.push({
      ...info,
      isOff: cur.m !== month,
      isSelected: selected && compare(cur, selected) === 0,
      isToday: today && compare(cur, today) === 0,
    });
  }
  return days;
}

export { addDays, compare, daysBetween, toIso };
