// Shared by the extension page and the isolated content script.
(() => {
  if (globalThis.ofdlI18n) return;

  // Keys are the original UI strings. Placeholders are interpolated only after lookup.
  const translations = {
    "Language": "语言",
    "Browser default": "跟随浏览器",
    "Dashboard": "首页",
    "Downloads": "下载",
    "Settings": "设置",
    "Download": "下载",
    "All Creator": "全部创作者",
    "Bulk Download": "批量下载",
    "Profile": "个人设置",
    "Primary navigation": "主导航",
    "Creator Collections": "创作者分组",
    "Sync": "同步",
    "Filter creators": "搜索创作者",
    "{0}, {1} users, {2} posts": "{0}，{1} 位用户，{2} 条帖子",
    "users ·": "位用户 ·",
    "posts": "条帖子",
    "No creator collections found.": "暂无创作者分组",
    "Sort creators": "创作者排序",
    "Assets Filter, {0} active": "资源筛选，已启用 {0} 项",
    "Assets Filter": "资源筛选",
    "Filter": "筛选",
    "Sort:": "排序",
    "Selected creators": "已选创作者",
    "Selected Creators": "已选创作者",
    "No creators selected": "尚未选择创作者",
    "Remove {0}": "移除 {0}",
    "Clear All": "清空",
    "Failed to create download session.": "无法创建下载任务。",
    "Download session id is missing.": "缺少下载会话 ID。",
    "Start Next Download": "开始下一次下载",
    "Operation in progress": "正在处理",
    "Operation completed with errors": "操作完成，部分项目出错",
    "Operation completed": "操作完成",
    "Some videos may not be downloaded using the browser extension due to": "浏览器扩展可能无法下载部分视频，原因是",
    "DRM protection": "DRM 保护",
    "Download Console": "下载控制台",
    "Debug": "调试",
    "Batch selection mode": "批量选择模式",
    "Creators": "创作者",
    "Filtered {0} creators": "筛选出 {0} 位创作者",
    "Loaded {0} creators": "已加载 {0} 位创作者",
    "Selected {0} creator{1}": "已选 {0} 位创作者",
    "Filtered mode: auto paging paused.": "筛选期间已暂停自动翻页。",
    "Loading creators...": "正在加载创作者…",
    "Scroll to bottom to load more creators.": "滚动到底部加载更多创作者。",
    "All creators loaded.": "已加载全部创作者。",
    "Loading creator collections...": "正在加载创作者分组…",
    "Select a collection to load creators.": "选择分组以加载创作者。",
    "Photos": "图片",
    "Videos": "视频",
    "All": "全部",
    "Post": "帖子",
    "Message": "私信",
    "7 days": "7 天",
    "30 days": "30 天",
    "90 days": "90 天",
    "Custom": "自定义",
    "Posts": "帖子",
    "Messages": "私信",
    "Archived": "已归档",
    "Stories": "动态",
    "Highlights": "精选",
    "Purchased": "已购买",
    "Select at least one creator first.": "请至少选择一位创作者。",
    "Saved as default.": "已保存为默认设置。",
    "Output folder authorization was canceled.": "已取消保存文件夹授权。",
    "Auth Error: Please log in to onlyfans.com and then click Retry.": "请先登录 onlyfans.com，然后重试。",
    "Retry get creator list": "重新获取创作者列表",
    "No creators matched this filter.": "没有符合条件的创作者。",
    "MODE:": "模式",
    "SINGLE": "单选",
    "MULTI": "多选",
    "DOWNLOAD": "下载",
    "Choose collection": "选择分组",
    "Creator source": "创作者来源",
    "Batch selection": "批量选择",
    "Save as default": "保存为默认设置",
    "Start": "开始日期",
    "End": "结束日期",
    "Media Source": "资源来源",
    "Image": "图片",
    "Video": "视频",
    "Date Range": "日期范围",
    "File Size": "文件大小",
    "Batch rules": "批量下载规则",
    "Media source": "资源来源",
    "Media types": "媒体类型",
    "Purchase type": "购买类型",
    "Date range": "日期范围",
    "File size": "文件大小",
    "Starting...": "正在启动…",
    "Start {0} Now": "开始下载（{0} 位）",
    "Close": "关闭",
    "OnlyFans authorization needed": "需要验证 OnlyFans 登录状态",
    "Confirm that onlyfans.com is logged in, then verify again.": "请确认已登录 onlyfans.com，然后重新验证。",
    "Before continuing": "验证步骤",
    "Open or switch to the OnlyFans tab.": "打开或切换到 OnlyFans 标签页。",
    "Make sure your account is fully logged in.": "确认账号已登录。",
    "Return here and confirm authorization.": "回到这里，点击“确认授权”。",
    "Checking authorization...": "正在验证…",
    "Confirm authorization": "确认授权",
    "OnlyFans tab closed before load completed.": "OnlyFans 标签页在加载完成前已关闭。",
    "Timed out waiting for OnlyFans tab to finish loading.": "等待 OnlyFans 标签页加载超时。",
    "Failed to create OnlyFans tab.": "无法打开 OnlyFans 标签页。",
    "OnlyFans login not detected. Sign in, then try again.": "未检测到 OnlyFans 登录状态，请登录后重试。",
    "OnlyFans verification is still loading. Refresh the site, then try again.": "OnlyFans 验证信息尚未加载完毕，请刷新网站后重试。",
    "OnlyFans session is missing. Sign in, then try again.": "OnlyFans 会话已失效，请重新登录后重试。",
    "OnlyFans authentication cookies are missing.": "缺少 OnlyFans 登录所需的 Cookie。",
    "OnlyFans authentication check failed.": "OnlyFans 登录验证失败。",
    "OnlyFans authentication is not ready: {0}.": "OnlyFans 登录验证未完成，当前状态为 {0}。",
    "Authentication check failed. Please confirm your account is logged in on onlyfans.com, then retry.": "登录验证失败，请确认已在 onlyfans.com 登录，然后重试。",
    "Super Large Video Mode (SLVM)": "超大视频模式（SLVM）",
    "Driven by OFDownloader Engine": "由 OFDownloader 引擎提供支持",
    "Move {0} to": "将“{0}”移至",
    "Directory": "文件夹",
    "Filename": "文件名",
    "Available": "可用字段",
    "Move {0} up": "上移“{0}”",
    "Move {0} down": "下移“{0}”",
    "Creator": "创作者",
    "Media Type": "媒体类型",
    "Response Type": "内容类型",
    "Date": "日期",
    "Reverse TS": "倒序时间戳",
    "MID": "媒体 ID",
    "Resolution": "分辨率",
    "Selected folder: {0}": "已选文件夹：{0}",
    "No folder selected": "尚未选择文件夹",
    "Super Large Video Mode is not supported by this browser.": "此浏览器不支持超大视频模式。",
    "Switch to browser storage?": "切换到浏览器存储？",
    "We recommend keeping SLVM enabled for large downloads.": "下载大文件时，建议保持超大视频模式开启。",
    "Browser storage may cause repeated downloads.": "使用浏览器存储可能导致重复下载。",
    "Large files may fail from higher memory usage.": "下载大文件时，内存占用过高可能导致下载失败。",
    "If SLVM is causing problems, contact us and we will help.": "如使用超大视频模式时遇到问题，请联系支持人员。",
    "Keep SLVM enabled": "保持开启",
    "Switch to browser storage": "切换到浏览器存储",
    "Selected folder": "已选文件夹",
    "Output folder selected: {0}": "已选择保存文件夹：{0}",
    "Failed to choose output folder.": "选择保存文件夹失败。",
    "Filename zone requires at least one token.": "文件名至少需要一个字段。",
    "Output structure is invalid.": "保存路径格式无效。",
    "Output structure saved.": "已保存路径设置。",
    "Enable Super Large Video Mode": "启用超大视频模式",
    "Super-Speed": "高速下载",
    "Lightweight": "轻量",
    "Smart De-duplication": "智能去重",
    "Checking...": "正在检查…",
    "Choose output folder again": "重新选择保存文件夹",
    "Output Structure": "保存路径设置",
    "Drag tokens into directory and filename zones.": "将字段拖到文件夹或文件名区域。",
    "Directory Zone": "文件夹",
    "{0} token controls": "“{0}”字段操作",
    "Drop tokens here.": "将字段拖到这里。",
    "Filename Zone": "文件名",
    "Available Tokens": "可用字段",
    "Save Output Structure": "保存路径设置",
    "Reset to default layout": "恢复默认布局",
    "Existing": "已存在",
    "Sent": "已交接",
    "Waiting": "等待中",
    "Failed": "失败",
    "Skipped": "已跳过",
    "Accepted by Firefox": "Firefox 已接收",
    "Confirmation requested": "等待确认",
    "Preview {0}": "预览 {0}",
    "Discovering": "正在查找",
    "Resolving": "正在解析",
    "Waiting for Firefox": "等待 Firefox",
    "Decrypting": "正在解密",
    "Merging": "正在合并",
    "Writing": "正在写入",
    "Downloading": "下载中",
    "Preparing": "准备中",
    "Loading preview": "正在加载预览",
    "Save {0}": "保存 {0}",
    "Save": "保存",
    "Save {0} again": "重新保存 {0}",
    "Resave": "重新保存",
    "Preview path is missing.": "缺少预览路径。",
    "Output folder permission is required before previewing this file.": "请先授予保存文件夹的访问权限，再预览文件。",
    "Preview filename is missing.": "缺少预览文件名。",
    "The downloaded file could not be found in the selected output folder.": "在所选文件夹中找不到已下载的文件。",
    "Failed to read downloaded file.": "读取下载文件失败。",
    "Failed to load preview.": "加载预览失败。",
    "Downloaded media preview": "已下载媒体预览",
    "Close preview": "关闭预览",
    "Loading...": "加载中…",
    "Preview unavailable.": "暂时无法预览。",
    "Running": "运行中",
    "Error": "错误",
    "Completed": "已完成",
    "Output directory permission is required before download starts.": "开始下载前，请授予保存文件夹访问权限。",
    "Batch request id is missing.": "缺少批量下载请求 ID。",
    "Queued request {0} with {1} creator(s).": "已将 {1} 位创作者的下载请求 {0} 加入队列。",
    "Site task request id is missing.": "缺少站内下载请求 ID。",
    "No downloadable tasks were submitted.": "没有可供下载的任务。",
    "Request {0} produced no runnable task(s).": "请求 {0} 没有可执行的下载任务。",
    "Request {0} queued {1} site task(s).": "请求 {0} 已添加 {1} 个站内下载任务。",
    "Waiting for output folder...": "等待选择保存文件夹…",
    "Checking output...": "正在检查保存位置…",
    "Output folder ready{0}": "保存文件夹已就绪{0}",
    "Browser download storage ready": "浏览器存储已就绪",
    "Canceled batch request.": "已取消批量下载。",
    "Canceled all app downloads.": "已取消扩展中的全部下载。",
    "No creators were selected for batch download.": "尚未选择要批量下载的创作者。",
    "Failed to analyze {0}: {1}": "分析 {0} 失败：{1}",
    "No downloadable tasks were produced.": "未找到可下载的内容。",
    "Request {0} discovered {1} runnable task(s).": "请求 {0} 找到 {1} 个可执行的下载任务。",
    "Batch request failed: {0}": "批量下载请求失败：{0}",
    "Download failed.": "下载失败。",
    "This media is unavailable.": "此媒体暂不可用。",
    "Download center": "下载中心",
    "Download queues": "下载队列",
    "Download logs": "下载日志",
    "Processing": "处理中",
    "selected folder": "所选文件夹",
    "Output folder access was denied. Choose the same folder again or allow file access in the browser settings for {0}.": "保存文件夹访问被拒绝。请重新选择同一文件夹，或在浏览器设置中允许 {0} 访问文件。",
    "Resource files will be saved to folder: {0}.": "文件将保存到 {0}。",
    "Set an output folder to continue download tasks.": "请先设置保存文件夹，再继续下载。",
    "Choose output folder": "选择保存文件夹",
    "Confirm output folder": "确认保存文件夹",
    "{0}/{1} completed · {2} running · {3} failed": "已完成 {0}/{1} · 进行中 {2} · 失败 {3}",
    "No downloads in this app session": "本次会话暂无下载任务",
    "No processing tasks": "暂无处理中的任务",
    "No completed tasks": "暂无已完成的任务",
    "No failed tasks": "暂无失败的任务",
    "Canceled from app download center.": "已从下载中心取消。",
    "Download center canceled all app requests.": "已在下载中心取消全部请求。",
    "{0}/{1} done": "已完成 {0}/{1}",
    "{0} file size skipped": "有 {0} 个文件因大小限制被跳过",
    "Site": "站内",
    "{0} · site download": "{0} · 站内下载",
    "{0} creators · site download": "{0} 位创作者 · 站内下载",
    "1 creator": "1 位创作者",
    "{0} creators": "{0} 位创作者",
    "Download Center": "下载中心",
    "Cancel": "取消",
    "Canceling...": "正在取消…",
    "Cancel All": "全部取消",
    "Export Error Log": "导出错误日志",
    "Logs": "日志",
    "Diagnostics": "诊断",
    "Waiting for log output...": "正在等待日志…",
    "Close panel": "关闭面板",
    "Analyzing {0} from {1}...": "正在分析 {0} 的{1}…",
    "Analyze page {0}: found {1} item(s), total {2}.": "已分析第 {0} 页，找到 {1} 项，共 {2} 项。",
    "Batch discovery canceled by user.": "用户已取消批量查找。",
    "Fetching complete creator list": "正在获取全部创作者",
    "Download canceled: output directory authorization is required.": "下载已取消，请先授予保存文件夹访问权限。",
    "Download canceled: {0}": "下载已取消：{0}",
    "Output directory became unavailable. Please authorize a directory again.": "保存文件夹已不可用，请重新授权。",
    "Current environment does not support showDirectoryPicker.": "当前环境不支持选择文件夹。",
    "Directory permission is not granted.": "未授予文件夹访问权限。",
    "Missing local OnlyFans configuration": "缺少本地 OnlyFans 配置。",
    "Filename template is required.": "请设置文件名模板。",
    "Filename template cannot contain '/' or '\\'.": "文件名模板不能包含斜杠或反斜杠。",
    "Unknown template token(s): {0}": "未知模板字段：{0}",
    "Directory depth cannot exceed {0} segments.": "文件夹层级不能超过 {0} 层。",
    "Filename template rendered as empty; fallback stem 'output' is used.": "文件名为空，已改用默认名称 output。",
    "Relative path exceeded {0} chars and was truncated.": "相对路径超过 {0} 个字符，已截短。",
    "Audio": "音频",
    "Resource": "资源",
    "{0} preview": "{0}预览",
    "{0} preview unavailable": "{0}暂时无法预览",
    "Download progress": "下载进度",
    "Canceling…": "正在取消…",
    "Opening…": "正在打开…",
    "Downloading {0}%…": "正在下载 {0}%…",
    "Downloading…": "正在下载…",
    "Decrypting…": "正在解密…",
    "Merging…": "正在合并…",
    "Writing…": "正在写入…",
    "Opening Firefox…": "正在打开 Firefox…",
    "Preparing DRM…": "正在准备 DRM…",
    "Resource {0} of {1}": "第 {0} 项，共 {1} 项",
    "Download resources one by one": "逐个下载资源",
    "Firefox Android requires a separate confirmation for each resource.": "在 Android 版 Firefox 中，每个资源都需要单独确认。",
    "Close and skip remaining resources": "关闭并跳过剩余资源",
    "Resource {0}: {1}": "资源 {0}：{1}",
    "Cancel current": "取消当前任务",
    "Skip": "跳过",
    "Download task status": "下载任务状态",
    "Finished": "已结束",
    "Unknown": "未知",
    "{0} video": "{0} 个视频",
    "{0} image": "{0} 张图片",
    "{0} DRM": "{0} 个 DRM 文件",
    "{0} file": "{0} 个文件",
    "Choose Folder": "选择文件夹",
    "Cancel Processing Tasks": "取消处理中的任务",
    "Clear Pending Tasks": "清空待处理任务",
    "No Processing Tasks": "暂无处理中的任务",
    "Close side panel": "关闭侧栏",
    "Open side panel": "打开侧栏",
    "No pending tasks": "暂无待处理任务",
    "No finished tasks": "暂无已结束任务",
    "Added to the sidebar for processing": "已添加到侧栏，等待处理",
    "OFDownloader in-site sidebar": "OFDownloader 站内侧栏",
    "Post · @": "帖子 · @",
    "resources": "个资源",
    "Auto-collapse on outside interaction": "点击侧栏外部时自动收起",
    "Open Finished when complete": "完成后自动切换到“已结束”",
    "Finish the current post before starting another multi-resource download.": "请先完成当前帖子，再开始另一组下载。",
    "Download submission was canceled before it could start.": "下载任务在开始前已取消。",
    "Unable to reset the previous Firefox download handoff.": "无法重置上次交给 Firefox 的下载任务。",
    "Output storage check failed": "检查保存位置失败",
    "Canceled from in-site sidebar.": "已从站内侧栏取消。",
    "DRM processing canceled by user.": "用户已取消 DRM 处理。",
    "Manual review item was dismissed.": "已关闭待确认项目。",
    "OnlyFans tab was closed or navigated away.": "OnlyFans 标签页已关闭或已跳转到其他页面。",
    "Firefox confirmation ready": "已可在 Firefox 中确认",
    "Firefox direct download ready": "已可在 Firefox 中直接下载",
    "Manual review item was dismissed before Firefox delivery.": "交给 Firefox 前已关闭待确认项目。",
    "Canceled.": "已取消。",
    "Loading…": "加载中…",
    "Preparing…": "准备中…",
    "Done": "已完成",
    "Opening": "正在打开",
    "Choose download resolution": "选择下载分辨率",
    "Download failed": "下载失败",
    "Download successful": "下载成功",
    "Video details": "视频详情",
    "Close video details": "关闭视频详情",
    "Known total {0} · {1} with unknown duration": "已知总时长 {0} · 另有 {1} 时长未知",
    "Total {0}": "总时长 {0}",
    "Duration unknown": "时长未知",
    "Unknown duration": "时长未知",
    "To unlock: {0} · {1}": "待解锁：{0} · {1}",
    "· {0} available": "· 可查看 {0}",
    "More duration info": "查看时长详情",
    "No preview videos available.": "暂无可预览的视频。",
    "Download request submission failed.": "提交下载请求失败。",
    "Download page closed before the task completed.": "任务完成前下载页面已关闭。",
    "Download request acknowledgement timed out.": "下载请求确认超时。",
    "ORIGINAL": "原画",
    "RESOLUTION": "分辨率",
    "Download resolution": "下载分辨率",
    "No downloadable media found.": "未找到可下载的媒体。",
    "Some videos were auto-downgraded to available resolutions.": "部分视频已自动切换至可用的较低分辨率。",
    "Click to open the resource details page to download.": "点击进入资源详情页下载。",
    "SUCCESS": "成功",
    "WARN": "警告",
    "ERROR": "错误",
    "PROGRESS": "进度",
    "INFO": "信息",
    "Skipped {0} {1}": "已跳过 {0} 项。",
    "Canceled by user.": "用户已取消。",
    "Unknown task error.": "任务发生未知错误。",
    "FILE": "文件",
    "IMG": "图片",
    "Onlyfans Downloader Chrome": "OnlyFans 下载助手",
    "POSTS": "帖子",
    "MESSAGES": "私信",
    "ARCHIVED": "已归档",
    "STORIES": "动态",
    "HIGHLIGHTS": "精选",
    "PURCHASED": "已购买",
    "ALL": "全部"
  };
  const siteKeys = [
    "Download",
    "Loading…",
    "Preparing…",
    "Downloading…",
    "Downloading",
    "Done",
    "Opening",
    "Failed",
    "Choose download resolution",
    "Download progress",
    "Download failed",
    "Download successful",
    "Unknown",
    "Video details",
    "Close video details",
    "Close",
    "Known total {0} · {1} with unknown duration",
    "Total {0}",
    "Duration unknown",
    "Unknown duration",
    "To unlock: {0} · {1}",
    "· {0} available",
    "More duration info",
    "No preview videos available.",
    "Download request submission failed.",
    "Download page closed before the task completed.",
    "Download request acknowledgement timed out.",
    "ORIGINAL",
    "RESOLUTION",
    "Download resolution",
    "No downloadable media found.",
    "Some videos were auto-downgraded to available resolutions.",
    "Click to open the resource details page to download."
  ];
  const api = globalThis.browser || globalThis.chrome;
  const storageKey = "ofdl.cache.app.language";
  const isApp = location.protocol.endsWith("-extension:");
  const listeners = new Set();
  const defaultLanguage = () => /^zh\b/i.test(api.i18n.getUILanguage() || navigator.language) ? "zh-CN" : "en";
  let preference = "auto";
  let language = defaultLanguage();

  function t(text, ...values) {
    if (typeof text !== "string") return text;
    const key = text.trim();
    const localized = language === "zh-CN" && Object.hasOwn(translations, key)
      ? text.replace(key, () => translations[key]) : text;
    return values.length ? localized.replace(/\{(\d+)\}/g, (_, i) => String(values[i])) : localized;
  }

  function apply(value) {
    preference = ["en", "zh-CN"].includes(value) ? value : "auto";
    const next = preference === "auto" ? defaultLanguage() : preference;
    if (isApp) {
      document.documentElement.lang = next;
      const picker = document.querySelector(".ofdl-language");
      if (picker) picker.value = preference;
    }
    if (next === language) return;
    language = next;
    if (isApp) document.title = t("Onlyfans Downloader Chrome");
    for (const listener of listeners) listener(next);
    if (pending.size) setTimeout(() => pending.clear(), 0);
    if (!isApp) window.dispatchEvent(new CustomEvent("ofdl:locale", { detail: language }));
  }

  api.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[storageKey]) apply(changes[storageKey].newValue);
  });
  const ready = api.storage.local.get(storageKey)
    .then(data => apply(data[storageKey]), () => apply("auto"));

  function selector(h) {
    const label = t("Language");
    return h("select", {
      class: "ofdl-language", value: preference, title: label, "aria-label": label,
      onChange: async event => {
        const input = event.target;
        const value = input.value;
        try {
          await api.storage.local.set({ [storageKey]: value });
          apply(value);
        } catch {
          input.value = preference;
        }
      }
    }, [
      h("option", { value: "auto" }, t("Browser default")),
      h("option", { value: "zh-CN", lang: "zh-CN" }, "简体中文"),
      h("option", { value: "en", lang: "en" }, "English")
    ]);
  }

  // Carry unsaved controls across the language change only, never across navigation.
  const pending = new Map();
  function keepOnChange(onUnmount, page, refs, form) {
    const saved = pending.get(page);
    if (saved) {
      pending.delete(page);
      refs.forEach((ref, i) => { ref.value = saved.values[i]; });
      if (form) Object.assign(form, saved.form);
    }
    const save = () => {
      pending.set(page, { values: refs.map(ref => ref.value), form: { ...form } });
    };
    listeners.add(save);
    onUnmount(() => listeners.delete(save));
    return Boolean(saved);
  }

  // Recreate translated Vue views on a language change, keeping the download service alive.
  function view(ref, onUnmounted, render) {
    const current = ref(language);
    const update = next => { current.value = next; };
    listeners.add(update);
    onUnmounted(() => listeners.delete(update));
    return () => render(current.value);
  }

  // The page script only needs its own labels. Keep extension storage in the isolated world.
  async function prepareSiteScript(script) {
    await ready;
    script.dataset.ofdlLocale = language;
    script.dataset.ofdlMessages = JSON.stringify(Object.fromEntries(siteKeys.map(key => [key, translations[key]])));
    script.addEventListener("load", () => {
      if (script.dataset.ofdlLocale !== language)
        window.dispatchEvent(new CustomEvent("ofdl:locale", { detail: language }));
    }, { once: true });
  }

  let chinese;
  function elementLocale(base) {
    if (language === "en") return base;
    if (chinese) return chinese;
    const weekdays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    const week = prefix => Object.fromEntries(weekdays.map((day, i) => [day, prefix + "日一二三四五六"[i]]));
    const datepicker = {
      ...base.el.datepicker,
      now: "现在", today: "今天", cancel: "取消", clear: "清空", confirm: "确定",
      dateTablePrompt: "使用方向键和回车键选择日期", monthTablePrompt: "使用方向键和回车键选择月份",
      yearTablePrompt: "使用方向键和回车键选择年份", selectedDate: "已选日期",
      selectDate: "选择日期", selectTime: "选择时间", startDate: "开始日期", endDate: "结束日期",
      startTime: "开始时间", endTime: "结束时间", prevYear: "上一年", nextYear: "下一年",
      prevMonth: "上个月", nextMonth: "下个月", year: "年", weeks: week(""), weeksFull: week("星期"),
      months: Object.fromEntries(months.map((month, i) => [month, (i + 1) + "月"]))
    };
    months.forEach((_, i) => { datepicker["month" + (i + 1)] = (i + 1) + "月"; });
    chinese = {
      name: "zh-cn",
      el: {
        ...base.el, datepicker,
        inputNumber: { decrease: "减少数值", increase: "增加数值" },
        select: { loading: "加载中", noMatch: "无匹配数据", noData: "暂无数据", placeholder: "请选择" },
        dialog: { ...base.el.dialog, close: "关闭对话框" },
        messagebox: { ...base.el.messagebox, title: "提示", confirm: "确定", cancel: "取消", error: "输入内容不正确" },
        empty: { description: "暂无数据" }
      }
    };
    return chinese;
  }

  globalThis.ofdlI18n = Object.freeze({ ready, t, selector, view, keepOnChange, prepareSiteScript, elementLocale });
})();
