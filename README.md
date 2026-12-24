# OnlyFans Downloader for Chrome

![OnlyFans Downloader UI Banner](https://hlsdownloader.com/screenshot/1280-1024x640.png)

OnlyFans Downloader is a Chrome extension from OFDownloader. It lets you save individual videos and images or download supported media in batches.

[Get the Chrome ZIP](https://hlsdownloader.com/how-to-install-onlyfans-downloader-from-a-zip-file) · [View release notes](https://github.com/mediadown/Onlyfans-Downloader/releases)

## ✨ Features

<table>
  <tr>
    <td align="middle">
      <strong>📥 Download Modes</strong>
      <hr>
      <ul align="left">
        <li>Bulk downloads from the timeline and messages</li>
        <li>Individual downloads from supported posts</li>
      </ul>
    </td>
    <td align="middle">
      <strong>⚙️ Customizability</strong>
      <hr>
      <ul align="left">
        <li>Organize downloaded media into folders</li>
        <li>Choose whether to include previews</li>
      </ul>
    </td>
    <td align="middle">
      <strong>🔎 Deduplication</strong>
      <hr>
      <ul align="left">
        <li>Skip duplicate media during downloads</li>
      </ul>
    </td>
  </tr>
</table>

## Downloader for onlyfans.com

The Chrome extension adds download buttons to supported OnlyFans posts and galleries. Sign in directly on OnlyFans and use the extension for content you have permission to download.

## 🚀 Installation

### Manual Installation

1. [Download the Chrome extension ZIP](https://hlsdownloader.com/how-to-install-onlyfans-downloader-from-a-zip-file) and extract it to a folder.
2. Open `chrome://extensions/` and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.

See the [illustrated installation guide](https://hlsdownloader.com/how-to-install-onlyfans-downloader-from-a-zip-file) or [verify the ZIP checksum](https://hlsdownloader.com/guide/verify-installer) before installing.

### Web Store

The Chrome extension is currently distributed as a ZIP for manual installation.

## 🤔 FAQ

**What can I download with the extension?**  
You can save supported videos and photos from OnlyFans posts you can access and have permission to download. Protected streams have limited support.

**Why won't Chrome load the extension?**  
Extract the ZIP first. In **Load unpacked**, select the folder that directly contains `manifest.json`.

**Where can I get help?**  
Check the [Wiki](https://github.com/mediadown/Onlyfans-Downloader/wiki) or [Discussions](https://github.com/mediadown/Onlyfans-Downloader/discussions). For reproducible bugs, open an [Issue](https://github.com/mediadown/Onlyfans-Downloader/issues) with your Chrome version, extension version, and steps to reproduce.

## 🤝 Contributing to OnlyFans Downloader

Contributions are welcome. Open a [pull request](https://github.com/mediadown/Onlyfans-Downloader/pulls) with your suggested changes.

## 🙏 Support

If you find the extension useful, give this project a star on GitHub.

## Local Widevine device (DRM key service)

This unpacked build resolves DRM content keys locally instead of calling a remote key service.

- The supplied WVD v2 device is packaged at `private/device.wvd`. Replace that file if you need to use another device, then reload the extension in `chrome://extensions/`.
- On a DRM download, `background.js` handles `Drm.RequestKey` through `ofdl-local-cdm.js`: it builds the Widevine license challenge from the manifest PSSH with the packaged device, requests a license from OnlyFans using the signed-in browser session, and returns the content keys to the existing decryption pipeline.
- `ofdl-drm-headers.json` is a `declarativeNetRequest` rule that makes the license request carry OnlyFans' expected Origin/Referer headers. It only matches the license endpoint.
- The device file and derived keys are never sent to a third-party service and are not written to logs.

Only download content you are allowed to access.

### Tests

```text
node --test tests/cdm.test.mjs
```

## Disclaimer

OnlyFans is a registered trademark of Fenix International Ltd. This Chrome extension operates independently of Fenix International Ltd.
