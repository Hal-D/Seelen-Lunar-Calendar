# Seelen Lunar Calendar

Chinese lunar calendar and China statutory holidays popup widget for Seelen UI 2.8.x. Widget id `@hal-d/lunar-calendar`. License AGPL-3.0-only. Lunar dates are computed with [lunar-javascript](https://github.com/6tail/lunar-javascript) (MIT, by 6tail).

![Banner](docs/screenshots/banner-21x9.png)

![Listing, February 2026](docs/screenshots/listing-16x9-2026-02.png)

![Listing, November 2026](docs/screenshots/listing-16x9-2026-11.png)

![Listing, February 2027](docs/screenshots/listing-16x9-2027-02.png)

![Portrait](docs/screenshots/portrait-1x1.png)

# 农历日历（Seelen UI）

给 Seelen UI 工具栏用的农历日历弹窗。外观和交互接近自带日历，只是每个日期下面多一行农历；节气、传统节日会替换这行小字，法定假日和调休在格子右上角标「休」或「班」。

要求 **Seelen UI 2.8.11** 或更高版本。当前安装包版本：**v1.1.0**。

## 已经装了 v1.0.x，点击日期没反应？

这通常不是文件没放对。工具栏能出现「日期（农历）」并正常显示日期，说明插件已经加载；但 **Seelen 对第三方部件默认是关闭的**。点击时内部会执行 `trigger("@hal-d/lunar-calendar")`，如果这个部件没有在设置里启用，命令会直接失败，而且界面上没有任何提示。

请先打开 **Seelen 设置 → 左侧「农历日历」**，打开 **「启用此部件」** 开关。也可以到 **资源 → 部件** 列表里用开关打开它。然后再点工具栏日期。

从 v1.0.1 起，这个部件会显示在设置侧栏里。只替换安装文件夹 **不会** 关闭已经打开的「启用此部件」开关（该开关写在 `settings.json` 里，不在组件文件夹中）。

## 数据从哪来？不需要联网

组件里没有任何获取农历或节假日的网络接口，打开弹窗时只在本地算一次。

- **农历、节气、传统节日**：用开源库 [lunar-javascript](https://github.com/6tail/lunar-javascript) 在本机计算，已经打包进组件。
- **法定放假和调休**：写在本地的 `holidays.json` 里。已内置：
  - 2026 年：https://www.gov.cn/zhengce/content/202511/content_7047090.htm
  - 2027 年：https://www.gov.cn/zhengce/content/202611/content_7085101.htm

以后要加新年份，只要编辑这个 JSON，不必改代码，也不需要接口。

## 安装

1. 如果以前装过旧版，先删除旧目录，避免混用文件（不必先关掉「启用此部件」）：

   `%APPDATA%\com.seelen.seelen-ui\widgets\zen-lunar-calendar\`

2. 解压 `zen-lunar-calendar-v1.1.0.zip`。
3. 把里面的 `zen-lunar-calendar` 文件夹整个复制到：

   `%APPDATA%\com.seelen.seelen-ui\widgets\`

   完整路径一般是：

   `C:\Users\<你的用户名>\AppData\Roaming\com.seelen.seelen-ui\widgets\zen-lunar-calendar\`

   这个文件夹里应能直接看到 `metadata.yml`、`index.js`、`holidays.json`。

4. 重启 Seelen UI。也可以按 `Ctrl + Win + Alt + R` 重载。
5. **启用部件**：若你在 v1.0.1 里已经打开过「启用此部件」，替换文件夹后一般仍是启用状态，可直接点工具栏日期。若开关是关的，打开 Seelen 设置，在左侧找到 **农历日历**（或到 **资源 → 部件** 列表），打开 **「启用此部件」**。从应用商店或拖入 `.slu` 安装的资源会自动启用；把文件夹复制进 `widgets\` **不会**自动启用。
6. 在工具栏空白处右键，打开 **模块 / Modules**，勾选 **日期（农历）**，同时取消勾选自带的 **日历 / Calendar**。新模块会出现在工具栏右侧，按住拖到原来日期的位置即可。

第一次点击新的日期时，Seelen 可能会询问这个第三方弹窗是否可以控制其他窗口（弹出、获取焦点、点外面关闭都需要这个权限）。请允许，否则弹窗可能无法正常显示或关闭。这是第三方 Popup 的常见提示，不是本组件在申请联网。

### 反向滚轮翻月

默认滚轮方向与自带日历相同：向下滚到上个月，向上滚到下个月。若这和你的习惯相反，打开 **设置 → 农历日历**，打开 **「反向滚轮翻月」**。打开后，向下滚变为下个月。

这个选项写在组件的 `metadata.yml` 里，由 Seelen 设置页直接提供开关。切换后立即生效，不必重载 Seelen；若日历弹窗当时是打开的，下一次滚动就会用新方向。

### 开发时的临时加载（可选）

Seelen 正在运行时，也可以用官方 CLI 把资源加载进当前会话（重启后失效）：

```powershell
# PowerShell 里 slu 是系统别名，请写 slu.exe
slu.exe resource load widget "C:\完整路径\zen-lunar-calendar"
```

卸载本次加载：

```powershell
slu.exe resource unload widget "C:\完整路径\zen-lunar-calendar"
```

请使用绝对路径。`slu resource load` 后通常会自动启用该部件。加载后如果工具栏里还没有「日期（农历）」，把 Fancy Toolbar 关闭再打开，或重启一次 Seelen。

## 怎么替换自带日历

官方没有提供「用新日历直接覆盖 `@seelen/calendar-popup`」的机制。本组件采用和官方日历相同的做法：附带一个指向 `@seelen/fancy-toolbar` 的日期插件，点击时执行 `trigger("@hal-d/lunar-calendar")` 打开这个弹窗。

所以需要同时做两件事：

- 在 **设置 → 农历日历** 里 **启用「农历日历」**（否则点击毫无反应）
- 在工具栏模块列表里：启用 **日期（农历）**，关闭自带 **日历**

只启用工具栏模块、不启用部件，日期能显示但点不开。只启用新的、不关闭旧的，工具栏上会同时出现两个日期。

## 使用

- 点工具栏日期打开弹窗；再点一次或点弹窗外面、按 `Esc` 关闭。
- 左右箭头翻月，主页图标回到今天并选中今天。滚轮也可以翻月，方向见上方「反向滚轮翻月」。
- 点某一天会选中它；底部显示该日的农历全称（如「丙午年 十月十八」），以及离下一个节气或常见传统节日还有几天。
- 一周的起始日跟随 Seelen 通用设置里的「一周开始于」（周一 / 周日 / 周六）。
- 颜色跟随 Seelen 当前主题和系统强调色；深色、浅色都会用主题变量。

## 每年如何更新节假日

打开弹窗一次后，组件会把内置的 `holidays.json` 复制到（若不存在）：

`%APPDATA%\com.seelen.seelen-ui\data\zen-lunar-calendar\holidays.json`

也就是：

`C:\Users\<你的用户名>\AppData\Roaming\com.seelen.seelen-ui\data\zen-lunar-calendar\holidays.json`

如果你以前用 v1.0.x 打开过弹窗，这个文件里可能只有 2026 年。**不必手工补 2027**：升级到 v1.1.0 后再打开一次弹窗，组件会把内置数据里文件尚未包含的年份合并进去并写回这个文件。你已经改过的年份（例如自定义过的 2026）会保留，不会被覆盖。

之后若要自己追加更新的年份，只需编辑这个文件，在 `years` 下增加条目，保存后重新打开弹窗即可。已有年份以这个文件为准；文件里没有写到的年份，仍会使用组件内置数据。

结构示例：

```json
{
  "years": {
    "2028": {
      "rest": [
        { "start": "2028-01-01", "end": "2028-01-03", "name": "元旦" }
      ],
      "work": [
        { "date": "2028-01-04", "name": "元旦" }
      ]
    }
  }
}
```

`rest` 是放假（标「休」），`work` 是调休上班（标「班」）。日期用公历 `YYYY-MM-DD`。国务院通知公布后再填入即可。

安装包里的 `holidays.json` 是内置模板；运行时会与上面这个 data 目录中的文件按年份合并，用户文件优先。

## 卸载

1. 在工具栏模块里重新勾选自带 **日历**，取消 **日期（农历）**。
2. 在设置里关闭「农历日历」（可选）。
3. 删除文件夹 `%APPDATA%\com.seelen.seelen-ui\widgets\zen-lunar-calendar\`。
4. 如需一并删掉你改过的节假日文件，再删除 `%APPDATA%\com.seelen.seelen-ui\data\zen-lunar-calendar\`。
5. 重启或重载 Seelen UI。

## 排查

如果启用部件之后仍然点不开，可以按下面检查：

1. **确认部件已启用**  
   打开 `%APPDATA%\com.seelen.seelen-ui\settings.json`，在 `byWidget` 里应有：

   ```json
   "@hal-d/lunar-calendar": { "enabled": true }
   ```

   如果没有这项，或 `enabled` 为 `false`，在设置里打开开关后再试。也可以手工加上这项后重载 Seelen。设置里的「资源 → 部件」列表应能看到「农历日历」。替换组件文件夹不会删除这项。

2. **查看 Seelen 日志**  
   日志在：

   `%LOCALAPPDATA%\com.seelen.seelen-ui\logs\Seelen UI.log`

   也就是：

   `C:\Users\<你的用户名>\AppData\Local\com.seelen.seelen-ui\logs\Seelen UI.log`

   用记事本打开，搜索 `@hal-d/lunar-calendar`、`Can't trigger a disabled widget`、`Widget not found`、`Failed to load Widget`。若出现 `Can't trigger a disabled widget`，仍是未启用。若出现 `Failed to load Widget`，是 `metadata.yml` 解析失败。

3. **打开部件开发者工具**  
   到 **设置 → 开发者选项**，打开 **「启用开发者工具」**，再看 **「部件」** 页。列表里应有 `@hal-d/lunar-calendar`，可查看状态并用 **「开发者工具」** 打开 WebView 控制台。也可以临时在 `metadata.yml` 里加一行 `debug: true`，创建窗口时会自动打开开发者工具；查完请改回或删掉这行。

## 许可

本组件以 AGPL-3.0-only 发布，因为它打包了官方的 [`@seelen-ui/lib`](https://www.npmjs.com/package/@seelen-ui/lib)（同样是 AGPL-3.0-only）。农历计算使用 MIT 许可的 lunar-javascript。
