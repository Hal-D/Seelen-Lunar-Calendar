# 农历日历

Seelen UI 工具栏上的农历日历弹窗：农历、节气、传统节日，以及中国法定节假日。

![农历日历](docs/screenshots/banner-21x9.png)

部件 id：`@hal-d/lunar-calendar`。需要 Seelen UI 2.8.11 或更高版本。

## 功能

- 每个日期下方显示农历；农历初一显示月份名
- 节气和常见传统节日替换这一行小字
- 法定放假标「休」，调休上班标「班」
- 左右箭头、回到今天、滚轮翻月
- 一周起始日、深浅色跟随 Seelen 当前设置
- 农历在本机计算，打开弹窗不联网

## 安装

**商店：** 在 Seelen 商店搜索「农历日历」或 Lunar Calendar 并安装。

**手动：** 将构建好的 `widget/`（须含 `index.js`）或发行包复制到：

`%APPDATA%\com.seelen.seelen-ui\widgets\seelen-lunar-calendar\`

手动安装后，在 **设置** 中启用「农历日历」。商店安装会自行启用。

然后在工具栏空白处右键，打开 **模块**，勾选 **日期（农历）**，并取消自带的 **日历**。点工具栏上的日期即可打开弹窗。

## 设置

**设置 → 农历日历 → 反向滚轮翻月。**

默认与自带日历相同：滚轮向下到上个月。打开后，滚轮向下改为下个月。切换后立即生效。

## 节假日数据

农历、节气和传统节日由 [lunar-javascript](https://github.com/6tail/lunar-javascript) 在本地计算。法定放假与调休已内置 2026、2027 年，整理自国务院办公厅在 [gov.cn](https://www.gov.cn/) 公布的通知。

要修改或追加年份，编辑用户副本（首次打开弹窗后生成）：

`%APPDATA%\com.seelen.seelen-ui\data\hal-d-lunar-calendar\holidays.json`

目录名来自部件 id `@hal-d/lunar-calendar`（去掉 `@`，把 `/` 换成 `-`）。源码只按文件名 `holidays.json` 读写，不另行指定目录。已有年份以该文件为准；文件里还没有的内置年份，会在下次打开弹窗时补上。在 `years` 下追加公历日期即可：`rest` 为放假，`work` 为调休上班。

## 截图

| 2027 年春节 | 2026 年 11 月 |
| --- | --- |
| ![2027 年春节](docs/screenshots/listing-16x9-2027-02.png) | ![2026 年 11 月](docs/screenshots/listing-16x9-2026-11.png) |

## 从源码构建

```bash
npm ci
npm test
npm run build
slu resource bundle widget widget
```

`npm run build` 生成 `widget/index.js`。`npm run package` 会再打出 `release/seelen-lunar-calendar-v1.1.0.zip`。

## 许可

本组件以 **AGPL-3.0-only** 发布，因为它打包了同样以 AGPL-3.0-only 发布的 [`@seelen-ui/lib`](https://www.npmjs.com/package/@seelen-ui/lib)。农历计算使用 6tail 的 lunar-javascript（MIT）。

## English

Lunar calendar popup for the Seelen UI toolbar: Chinese lunar dates, solar terms, traditional festivals, and mainland China statutory holidays (休 / 班). Widget id `@hal-d/lunar-calendar`. Requires Seelen UI 2.8.11+.

Install from the Seelen store (search “农历日历” or “Lunar Calendar”), or copy the built `widget/` folder into `%APPDATA%\com.seelen.seelen-ui\widgets\seelen-lunar-calendar\` and enable it in Settings. In toolbar modules, tick **日期（农历）** and untick the built-in **日历**.

**反向滚轮翻月** reverses the mouse wheel (default: wheel down goes to the previous month).

Holiday overrides live at `%APPDATA%\com.seelen.seelen-ui\data\hal-d-lunar-calendar\holidays.json`. Bundled 2026–2027 dates follow State Council notices on gov.cn. Lunar math is local via lunar-javascript.

License: AGPL-3.0-only, because the widget bundles `@seelen-ui/lib`. lunar-javascript is MIT, by 6tail.
