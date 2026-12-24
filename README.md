# OnlyFans Downloader

OnlyFans Downloader 是一个面向 Chrome / Edge 的浏览器扩展，用于下载你有权访问的 OnlyFans 图片和视频。支持单个下载、批量下载，以及带 Widevine DRM 的受保护视频。

> 本项目独立于 OnlyFans 官方。请仅下载你有权访问和保存的内容，并遵守 OnlyFans 服务条款及当地法律法规。

## 功能

- **单个下载 / 批量下载**：支持帖子、私信、归档、故事、精选和已购内容。
- **创作者与合集**：支持同步、筛选创作者和合集，按需选择下载范围。
- **灵活筛选**：可按媒体类型、资源来源、日期范围和文件大小筛选。
- **自定义保存**：可选择输出目录、按内容整理媒体，并决定是否包含预览图。
- **去重**：下载时跳过已下载的重复内容。
- **本地 DRM 授权**：内置 Widevine L3 设备，可在本地完成受保护视频的许可证请求和内容密钥获取，无需第三方密钥服务。
- **中文界面**。

## 安装

1. 打开仓库页面，点击 **Code → Download ZIP**，下载后完整解压到一个固定目录（不要直接在压缩包内加载扩展）。
2. 在 Chrome 地址栏打开 `chrome://extensions/`；Edge 打开 `edge://extensions/`。
3. 打开右上角的 **开发者模式**。
4. 点击 **加载已解压的扩展程序**，选择直接包含 `manifest.json` 的扩展目录。
5. 建议将扩展固定到浏览器工具栏。

## 使用方法

1. 在同一浏览器中登录 `onlyfans.com`，并打开或刷新 OnlyFans 页面。
2. 点击工具栏上的 **OnlyFans Downloader** 图标。
3. 选择创作者、资源来源（如帖子、私信、归档等）、媒体类型和日期/大小筛选条件。
4. 选择输出文件夹，点击开始下载；浏览器可能会就下载或文件保存权限进行询问。

## 更新扩展

覆盖更新本地文件，或拉取仓库最新版本后：

1. 打开 `chrome://extensions/` 或 `edge://extensions/`。
2. 点击 **OnlyFans Downloader** 卡片上的 **重新加载** 按钮。
3. 刷新已打开的 OnlyFans 页面。

如果浏览器提示扩展新增了权限，请确认。`declarativeNetRequest` 权限仅用于为 OnlyFans 的许可证请求修正 `Origin` / `Referer` 请求头。

## 本地 Widevine（DRM）

扩展已内置本地 DRM 密钥服务，不再依赖外部密钥服务：

- 设备文件为 `private/device.wvd`（WVD v2 / Android / L3）。
- 下载受 DRM 保护的视频时，`background.js` 会把 `Drm.RequestKey` 请求交给 `ofdl-local-cdm.js`。
- 本地 CDM 使用设备文件和 MPD 中的 Widevine PSSH 生成 License Challenge，通过当前 OnlyFans 登录会话请求许可证，在本机解包内容密钥后交给现有解密流程。
- 设备文件不会被发送给第三方服务，许可证密钥不会写入日志。
- 如需更换设备，请替换 `private/device.wvd`，然后到扩展管理页重新加载扩展。
- 相关文件：`ofdl-widevine/`（WVD 解析、PSSH 解析、许可证请求与密钥解包）、`ofdl-drm-headers.json`（仅匹配 OnlyFans 许可证接口的请求头规则）。

> 注意：`private/device.wvd` 包含用于 DRM 的设备私钥，而本仓库是公开仓库，请自行评估是否公开该文件。

## 权限与隐私

- 扩展仅请求运行所需权限：读取 OnlyFans Cookie 获取当前登录状态、存储设置、使用下载及标签页 API 等。
- 网络请求仅用于 OnlyFans 页面、媒体和许可证接口。
- Widevine 许可证请求和密钥处理均在本地完成，不会发送到第三方密钥服务。
- 具体权限可在安装时或扩展管理页查看。

## 开发与测试

项目为直接加载的未打包扩展，无需构建。

本地 CDM 单元测试（Node.js 20+）：

```text
node --test tests/cdm.test.mjs
```

测试覆盖 WVD 解析与校验、Widevine License Challenge / License 往返、PSSH 解析、OnlyFans License URL 与请求签名、完整密钥获取流程。

目录结构：

- `background.js`：扩展后台服务，包含 DRM 密钥请求入口
- `ofdl-local-cdm.js`、`ofdl-widevine/`：本地 Widevine CDM 与 OnlyFans 许可证客户端
- `ofdl-drm-headers.json`：许可证请求头规则
- `private/device.wvd`：WVD 设备文件
- `assets/`、`chunks/`、`content-scripts/`：已构建的扩展页面和内容脚本
- `tests/`：离线测试

## 常见问题

### 提示「没有 DRM 解密密钥」或 DRM 视频下载失败？

确认扩展已重新加载到最新版本，并刷新 OnlyFans 页面；确认当前浏览器已登录 OnlyFans。若刚更新过扩展，请到 `chrome://extensions/` 点击重新加载，并在弹出新增权限提示时确认。

### Chrome 提示无法加载扩展？

请先把 ZIP 完整解压，然后在「加载已解压的扩展程序」中选择直接包含 `manifest.json` 的文件夹。

### 更新后界面没有变化？

重新加载扩展，并刷新 OnlyFans 页面。

## 免责声明

OnlyFans 是 Fenix International Ltd. 的注册商标。本项目与 OnlyFans 官方无关，也未获得其认可或授权。请仅下载你有权访问、保存的内容，并遵守 OnlyFans 服务条款和当地法律法规。
