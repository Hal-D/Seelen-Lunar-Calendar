import bundledHolidays from "../holidays.json" with { type: "json" };
import { addDays, indexHolidays, mergeHolidayDocs } from "./holidays.js";
import {
  buildMonthGrid,
  dayInfo,
  footerNextText,
  isZh,
  monthTitle,
  weekdayLabels,
} from "./calendar-model.js";

const ICONS = {
  prev: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M10.25 3.25 5.75 8l4.5 4.75" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  home: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.75 7.25 8 2.75l5.25 4.5M4.25 6.75V13h7.5V6.75" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  next: `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5.75 3.25 10.25 8l-4.5 4.75" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

/**
 * Wheel-to-month direction. Default matches the built-in Seelen calendar:
 * wheel down (deltaY > 0) goes to the previous month.
 */
export function wheelMonthDelta(deltaY, reverseWheel) {
  if (!deltaY) return 0;
  const dir = deltaY < 0 ? 1 : -1;
  return reverseWheel ? -dir : dir;
}

export function todayOf(now = new Date()) {
  return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
}

/**
 * Mount the calendar into `root`. Returns a small controller used by the Seelen entry and preview.
 */
export function mountCalendar(root, options = {}) {
  const state = {
    holidays: indexHolidays(bundledHolidays),
    holidayDoc: bundledHolidays,
    lang: options.lang || "zh-CN",
    startOfWeek: options.startOfWeek || "Monday",
    reverseWheel: !!options.reverseWheel,
    today: options.today || todayOf(),
    view: null,
    selected: null,
  };
  state.selected = options.selected ? { ...options.selected } : { ...state.today };
  state.view = options.view ? { ...options.view } : { y: state.selected.y, m: state.selected.m };

  function applyHolidayDoc(doc) {
    state.holidayDoc = doc;
    state.holidays = indexHolidays(doc);
  }

  function paint() {
    const days = buildMonthGrid(
      state.view.y,
      state.view.m,
      state.startOfWeek,
      state.holidays,
      state.selected,
      state.today,
    );
    const selectedInfo = dayInfo(state.selected, state.holidays);
    const footerNext = footerNextText(state.selected, state.holidays, state.lang);
    const weekdays = weekdayLabels(state.lang, state.startOfWeek);
    const title = monthTitle(state.view.y, state.view.m, state.lang);

    root.className = "slu-std-popover lunar-cal";
    root.innerHTML = `
      <div class="lunar-cal-inner">
        <div class="lunar-header">
          <span class="lunar-title">${escapeHtml(title)}</span>
          <div class="lunar-actions">
            <button type="button" class="lunar-nav" data-act="prev" aria-label="${isZh(state.lang) ? "上一月" : "Previous month"}">${ICONS.prev}</button>
            <button type="button" class="lunar-nav" data-act="today" aria-label="${isZh(state.lang) ? "今天" : "Today"}">${ICONS.home}</button>
            <button type="button" class="lunar-nav" data-act="next" aria-label="${isZh(state.lang) ? "下一月" : "Next month"}">${ICONS.next}</button>
          </div>
        </div>
        <div class="lunar-weekdays">${weekdays.map((w) => `<div class="lunar-weekday">${escapeHtml(w)}</div>`).join("")}</div>
        <div class="lunar-grid">
          ${days
            .map((day) => {
              const cls = [
                "lunar-cell",
                day.isOff ? "is-off" : "",
                day.isToday ? "is-today" : "",
                day.isSelected ? "is-selected" : "",
                day.labelKind === "festival" ? "is-festival" : "",
                day.labelKind === "jieqi" ? "is-jieqi" : "",
              ]
                .filter(Boolean)
                .join(" ");
              const badge = day.badge
                ? `<span class="lunar-badge is-${day.badge === "休" ? "rest" : "work"}">${day.badge}</span>`
                : "";
              return `<button type="button" class="${cls}" data-act="select" data-date="${day.key}" tabindex="-1">${badge}<span class="lunar-num">${day.d}</span><span class="lunar-sub">${escapeHtml(day.label)}</span></button>`;
            })
            .join("")}
        </div>
        <div class="lunar-footer">
          <span class="lunar-full">${escapeHtml(selectedInfo.fullLunar)}</span>
          <span class="lunar-next">${escapeHtml(footerNext)}</span>
        </div>
      </div>
    `;
  }

  root.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn || !root.contains(btn)) return;
    const act = btn.getAttribute("data-act");
    if (act === "prev") shiftMonth(-1);
    else if (act === "next") shiftMonth(1);
    else if (act === "today") goToday();
    else if (act === "select") {
      const [y, m, d] = btn.getAttribute("data-date").split("-").map(Number);
      state.selected = { y, m, d };
      if (m !== state.view.m || y !== state.view.y) state.view = { y, m };
      paint();
    }
  });

  root.addEventListener(
    "wheel",
    (e) => {
      const delta = wheelMonthDelta(e.deltaY, state.reverseWheel);
      if (!delta) return;
      e.preventDefault();
      shiftMonth(delta);
    },
    { passive: false },
  );

  function shiftMonth(delta) {
    const dt = new Date(state.view.y, state.view.m - 1 + delta, 1);
    state.view = { y: dt.getFullYear(), m: dt.getMonth() + 1 };
    paint();
  }

  function goToday(now) {
    if (now) state.today = todayOf(now);
    else state.today = todayOf();
    state.view = { y: state.today.y, m: state.today.m };
    state.selected = { ...state.today };
    paint();
  }

  function setSettings({ lang, startOfWeek, reverseWheel } = {}) {
    if (lang) state.lang = lang;
    if (startOfWeek) state.startOfWeek = startOfWeek;
    if (reverseWheel !== undefined) state.reverseWheel = !!reverseWheel;
    paint();
  }

  function applyOverride(doc) {
    applyHolidayDoc(mergeHolidayDocs(bundledHolidays, doc));
    paint();
  }

  paint();

  return {
    goToday,
    setSettings,
    applyOverride,
    getState: () => ({ ...state, selected: { ...state.selected }, view: { ...state.view } }),
    bundledHolidays,
    addDays,
  };
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
