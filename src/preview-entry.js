import { mountCalendar } from "./render.js";

const params = new URLSearchParams(location.search);

function parseDate(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  return { y, m, d };
}

const theme = params.get("theme") === "light" ? "light" : "dark";
document.documentElement.dataset.theme = theme;
document.documentElement.style.colorScheme = theme;

const today = parseDate(params.get("today")) || { y: 2026, m: 11, d: 26 };
const selected = parseDate(params.get("select")) || { ...today };
const viewParam = params.get("view");
let view = { y: selected.y, m: selected.m };
if (viewParam && /^\d{4}-\d{2}$/.test(viewParam)) {
  const [y, m] = viewParam.split("-").map(Number);
  view = { y, m };
}

const root = document.getElementById("root");
const cal = mountCalendar(root, {
  lang: params.get("lang") || "zh-CN",
  startOfWeek: params.get("week") || "Monday",
  today,
  selected,
  view,
});

globalThis.__lunarCal = cal;
