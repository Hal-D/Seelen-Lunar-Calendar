/** @typedef {{ start?: string, end?: string, date?: string, name: string }} HolidaySpan */

/**
 * Flatten years.rest / years.work into lookup maps.
 * work days take precedence over rest days.
 * @param {unknown} raw
 * @returns {{ rest: Map<string, string>, work: Map<string, string> }}
 */
export function indexHolidays(raw) {
  const rest = new Map();
  const work = new Map();
  const years = raw && typeof raw === "object" ? raw.years : null;
  if (!years || typeof years !== "object") return { rest, work };

  for (const year of Object.values(years)) {
    if (!year || typeof year !== "object") continue;
    for (const item of year.rest || []) {
      if (!item?.name) continue;
      if (item.start && item.end) {
        for (const key of dateRange(item.start, item.end)) rest.set(key, item.name);
      } else if (item.date) {
        rest.set(item.date, item.name);
      }
    }
    for (const item of year.work || []) {
      if (!item?.name || !item.date) continue;
      work.set(item.date, item.name);
      rest.delete(item.date);
    }
  }
  return { rest, work };
}

/**
 * Merge two holiday documents. Years in `override` replace the same year in `base`.
 * Years only in `base` are kept, so a user file with just 2027 still gets bundled 2026.
 */
export function mergeHolidayDocs(base, override) {
  if (!override || typeof override !== "object") return base;
  const years = { ...(base?.years || {}) };
  for (const [year, data] of Object.entries(override.years || {})) {
    years[year] = data;
  }
  return {
    source: override.source || base?.source,
    note: override.note || base?.note,
    years,
  };
}


/**
 * Years present in the bundled document but absent from the user copy.
 * Used to decide whether the data-folder file should be updated on upgrade
 * without overwriting years the user already has (and may have edited).
 */
export function missingBundledYears(bundled, user) {
  const bundledYears = Object.keys(bundled?.years || {});
  const userYears = new Set(Object.keys(user?.years || {}));
  return bundledYears.filter((year) => !userYears.has(year));
}


function dateRange(start, end) {
  const out = [];
  let cur = parseIso(start);
  const last = parseIso(end);
  if (!cur || !last) return out;
  while (compare(cur, last) <= 0) {
    out.push(toIso(cur));
    cur = addDays(cur, 1);
  }
  return out;
}

export function parseIso(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split("-").map(Number);
  return { y, m, d };
}

export function toIso({ y, m, d }) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function addDays({ y, m, d }, n) {
  const dt = new Date(y, m - 1, d + n);
  return { y: dt.getFullYear(), m: dt.getMonth() + 1, d: dt.getDate() };
}

export function compare(a, b) {
  return a.y - b.y || a.m - b.m || a.d - b.d;
}

export function daysBetween(a, b) {
  const da = Date.UTC(a.y, a.m - 1, a.d);
  const db = Date.UTC(b.y, b.m - 1, b.d);
  return Math.round((db - da) / 86400000);
}
