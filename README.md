# Overleaf Review Reader

Read, search and export the review comments in the Overleaf project you have open. Bring a local reply draft back to its original discussion when you are ready to send it. JSON exports include the whole project, regardless of the current filters. Comment text is kept verbatim in `threads[].messages[].body`.

[简体中文](#简体中文) · [Privacy policy / 隐私政策](PRIVACY.md)

### Local installation

1. Download and unzip the ZIP from the [latest release](https://github.com/Xiguang-L/overleaf-review-reader/releases/latest).
2. Open `chrome://extensions`, turn on **Developer mode**, then choose **Load unpacked** and select the unzipped folder. If you cloned the source instead, select its `extension` folder.
3. Open an Overleaf project editor while signed in. Click **Overleaf Review Reader** from that tab. On first use, read the access notice and click **Read project comments**.

The reader follows Chrome's display language if it is English or Simplified Chinese, with English as the fallback. Use **Language** at the top of the reader to override it. Changing the interface language does not translate or change your comments or JSON export.

The extension reads review data available to the signed-in user and can fill a reply draft for you to review. It does not download the project's source files, talk to GitHub, or submit replies. It relies on Overleaf's internal endpoints, which may change. **Include selected source text** is off by default; excerpts and positions may be unavailable, and offsets are not mapped to local `.tex` lines.

### Fill in a local reply draft

1. Use **Export project JSON** to save the review threads and their IDs.
2. Create a separate draft file. Copy `project_id` and the target thread's `id` from the export, then put your reply text in `body`.
3. In the reader for the same project, choose the draft under **Fill in a local reply draft**. Check the filled text in Overleaf and send it there.

#### Draft JSON example

```json
{
  "project_id": "0123456789abcdef01234567",
  "thread_id": "0123456789abcdef01234568",
  "body": "I clarified this point in the methods section."
}
```

The example uses fictional IDs. Draft import uses your existing Overleaf session. It looks up the current source document, follows Overleaf's link to the discussion, and fills the native reply box. The discussion must be open, have a verifiable source location, and show its first message's options under your account permissions. Finish any existing unsent draft before importing another one.

Overleaf Review Reader is independent and is not affiliated with Overleaf.

## 简体中文

在已登录的 Overleaf 项目里点击扩展，可在新标签页阅读全项目的评论、回复和解决状态，也可把本地回复草稿填回原讨论。导出的 JSON 包含全项目讨论，正文在 `threads[].messages[].body`，按原样保存。

界面默认跟随 Chrome，支持英文和简体中文，其他界面语言默认用英文。可在阅读页右上方手动切换；语言设置不改变评论和 JSON。

### 本地加载

1. 从[最新发布页](https://github.com/Xiguang-L/overleaf-review-reader/releases/latest)下载 ZIP 并解压。
2. 打开 `chrome://extensions`，开启「开发者模式」，点「加载已解压的扩展程序」，选择解压后的目录。用源码安装时，选择 `extension` 文件夹。
3. 打开 Overleaf 项目的编辑器标签页，点击工具栏里的 **Overleaf Review Reader**。首次使用先看访问说明，再点「读取项目评论」。

### 读取范围

- 默认只发一个请求，读取当前项目的评论列表。不逐文件切换、不下载项目源码、不登录 GitHub，也不读取或保存 Cookie。扩展依靠用户点击后授予的 `activeTab` 临时权限；如果关了原标签页或切换了项目，需要重新从编辑器打开扩展。
- 「同时读取被圈选的原文」默认关闭。开启时额外读一次评论位置，用讨论 ID 关联引用原文。引用可缺失，评论正文照样保留。JSON 里的偏移量是 Overleaf 返回的字符位置，没有换算成本地 `.tex` 的文件路径或行号。
- Overleaf 不保证内部接口一直可用。接口异常会显示提示；没有可用正文时不能导出。部分缺失的导出保留 `body: null` 和 `body_status`，不会用引用原文补位。接口返回的字符串按原样保留。「读取诊断」只显示状态和计数，可用来定位问题。
- 扩展以打开时的账号权限读取，无法读取已删除或账号不可见的评论。扩展不会发送回复、标记已解决或修改源码。只支持 `overleaf.com` 及 `www.overleaf.com`；不包含 Track Changes、PDF 或 Git 同步。

### 填入本地回复草稿

1. 点「导出全项目 JSON」，保存原讨论和对应的 ID。
2. 新建一份草稿 JSON。把导出的 `project_id` 和原讨论的 `id` 分别填入 `project_id` 和 `thread_id`，再用 `body` 填回复正文。[查看格式示例](#draft-json-example)
3. 在同一项目的阅读页展开「填入本地回复草稿」，选择草稿文件。扩展会定位原讨论并填入回复框，核对后在 Overleaf 发送。

扩展使用已有的 Overleaf 登录会话。对应讨论需要仍处于开放状态，且当前账户能定位选区并看到首条消息的菜单。已有未发送草稿时，请先处理再导入下一份。

## Development / 开发

- Run `npm test` for the unit tests, which need no dependencies.
- Run `python tests/smoke.py` with Playwright and Chromium installed to test the viewer against simulated Overleaf responses. It does not visit real projects.
- Run `python tools/build_release.py <output-dir>` with Pillow installed to build the Chrome Web Store ZIP, icon and listing text. To capture both localized screenshots from a fictional project, run `python tests/smoke.py --screenshots <output-dir> --package <path-to-zip>`. See [Store submission](STORE-LISTING.md).

References: Overleaf's [thread loading](https://github.com/overleaf/overleaf/blob/main/services/web/frontend/js/features/review-panel/context/threads-context.tsx) and [project ranges](https://github.com/overleaf/overleaf/blob/main/services/web/frontend/js/features/review-panel/hooks/use-project-ranges.ts), and the [Mangluu exporter](https://github.com/Mangluu/overleaf-comments-export/tree/main/browser-extension).

License: [MIT](LICENSE).
