# Lunar Calendar

A toolbar calendar popup for Seelen UI. It follows the built-in calendar, with a lunar date under each day. Solar terms and common traditional festivals replace that line; official rest days are marked 休 and makeup workdays 班. Lunar dates are computed on your machine. No network access. Requires Seelen UI 2.8.11 or later.

Features: lunar date on every day (month name on the first day of a lunar month), solar terms and common festivals, mainland China public holidays for 2026 and 2027, month navigation by arrows or mouse wheel, and a jump back to today. Start of week and light/dark theme follow Seelen.

After install, enable the toolbar module “日期（农历）” / Date (Lunar) and disable the built-in Calendar. Click the toolbar date to open the popup; click again, click outside, or press Esc to close. The footer shows the selected day’s full lunar date and the countdown to the next solar term or common festival. A store install enables the widget. If you copied it into the widgets folder yourself, turn on “Enable this widget” in Settings first.

Settings → Lunar Calendar → “Reverse month scroll”. By default, wheel down goes to the previous month; when on, wheel down goes to the next month. The change applies immediately.

Statutory holidays are transcribed from State Council notices on gov.cn. To edit dates or add a year, change `%APPDATA%\com.seelen.seelen-ui\data\hal-d-lunar-calendar\holidays.json` (the folder name comes from widget id `@hal-d/lunar-calendar`). Years you already have are kept; missing bundled years are filled in the next time the popup opens. `rest` is a holiday, `work` is a makeup workday.

Source: https://github.com/Hal-D/Seelen-Lunar-Calendar

License: AGPL-3.0-only, because this widget bundles `@seelen-ui/lib` (also AGPL-3.0-only). Lunar calculations use lunar-javascript by 6tail (MIT).
