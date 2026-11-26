import { invoke, SeelenCommand, Settings, Widget } from "@seelen-ui/lib";
import { mergeHolidayDocs, missingBundledYears } from "./holidays.js";
import { mountCalendar } from "./render.js";

const widget = Widget.self;
const app = document.getElementById("app");
const root = document.getElementById("root");

await widget.init({ autoSizeByContent: app });

const calendar = mountCalendar(root, settingsToOpts(await Settings.getAsync()));
await loadHolidayOverride(calendar);

widget.onTrigger(() => calendar.goToday());
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") widget.hide();
});

await widget.ready();

await Settings.onChange((next) => {
  calendar.setSettings(settingsToOpts(next));
});

function settingsToOpts(settings) {
  const inner = settings.inner || settings;
  let reverseWheel = false;
  try {
    if (typeof settings.getCurrentWidgetConfig === "function") {
      reverseWheel = !!settings.getCurrentWidgetConfig().reverseWheel;
    }
  } catch {
    // Not running inside a Seelen webview, or the widget instance is not ready.
  }
  return {
    lang: settings.language || inner.language || "zh-CN",
    startOfWeek: settings.startOfWeek || inner.startOfWeek || "Monday",
    reverseWheel,
  };
}

async function loadHolidayOverride(cal) {
  let userDoc = null;
  try {
    const text = await invoke(SeelenCommand.ReadFile, { filename: "holidays.json" });
    if (text && text.trim()) {
      userDoc = JSON.parse(text);
    }
  } catch {
    // First run or no override file yet.
  }

  if (userDoc) {
    cal.applyOverride(userDoc);
  }

  // Keep years the user already has (they may have edited them). Append any
  // newly bundled years, such as 2027 after upgrading from v1.0.x, and write
  // the merged file back so later edits can be made in one place.
  const merged = mergeHolidayDocs(cal.bundledHolidays, userDoc);
  const shouldWrite = !userDoc || missingBundledYears(cal.bundledHolidays, userDoc).length > 0;
  if (!shouldWrite) return;
  try {
    await invoke(SeelenCommand.WriteFile, {
      filename: "holidays.json",
      content: `${JSON.stringify(merged, null, 2)}\n`,
    });
  } catch {
    // Writing is optional; bundled + merged data already works in memory.
  }
}
