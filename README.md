# ⬇️ LinkVault — Universal Link Downloader

<div align="center">
<img src="assets/demo.svg" alt="LinkVault — animated demo" width="100%"/>
</div>


> Paste any link. Download anything. One beautiful page.

**Live demo:** enable GitHub Pages (Settings → Pages → Deploy from branch → `/root`) — direct-file downloads work instantly in the browser. For YouTube/social video, run the local server below.

## ✨ Features
- 🔗 **Any link** — detects YouTube, Instagram, TikTok, X, Vimeo, direct files (.mp4 .mp3 .jpg .pdf .zip .apk…) & magnets
- ⚡ **Instant browser downloads** with a real progress bar (chunked fetch + Blob)
- 🎚️ Format picker: Best / MP4 / MP3 / WEBM (server mode)
- 🕘 **Local history** — re-download, delete, clear (localStorage, private)
- 📋 Paste anywhere (`Ctrl+V`), drag & drop a link, sample links built in
- 🖥️ **Zero-dependency Node server** (`server.js`) — uses [yt-dlp](https://github.com/yt-dlp/yt-dlp) if installed

## 🚀 Quick start
### Browser mode (no install)
Just open `index.html` — direct file links download instantly.

### Full mode — YouTube & social video (30 seconds)
```bash
# 1. (one time, optional but recommended) install yt-dlp
winget install yt-dlp.yt-dlp        # Windows
# macOS: brew install yt-dlp    |    Linux: sudo apt install yt-dlp

# 2. run the server
node server.js
# → open http://localhost:3030
```
Downloads land in your **Downloads** folder. No npm install needed — Node's built-ins only.

## 🛠️ Tech
Vanilla HTML/CSS/JS · Blob streaming download with progress · Node `http` server · yt-dlp subprocess

## ⚖️ Fair use
Only download content you own or have rights to. Respect each platform's terms & creators.

## ❤️ Author
Made by [@iliyasarete](https://github.com/iliyasarete) · MIT License
