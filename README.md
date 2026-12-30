<div align="center">
  <h1>🌌 ProSpace Workspace</h1>
  <p>An ultra-fluid, customizable, offline-first dashboard & workspace for Desktop, Mobile, and Browser Extensions.</p>

  <p>
    <a href="https://github.com/MR-PR0G/ProSpace/releases"><img src="https://img.shields.io/badge/Version-0.7.72-3b82f6.svg?style=flat-square" alt="Version"></a>
    <img src="https://img.shields.io/badge/Platform-PWA%20%7C%20Extension-10b981.svg?style=flat-square" alt="Platform">
    <img src="https://img.shields.io/badge/License-GPL--3.0-06b6d4.svg?style=flat-square" alt="License">
  </p>

  <p>
    <a href="https://mr-pr0g.github.io/ProSpace/" target="_blank" rel="noopener">
      <img src="https://img.shields.io/badge/🚀%20Launch%20Live%20Demo-mr--pr0g.github.io%2FProSpace-3b82f6?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Launch Live Demo">
    </a>
  </p>

  <br />
  <img src="Demos/ScreenShots.png" alt="ProSpace Workspace Preview" width="100%" style="border-radius: 16px;" />
</div>

---

## 🌟 What is ProSpace?

**ProSpace Workspace** is a high-performance new-tab dashboard and progressive web application built from the ground up with **pure vanilla ES modules and zero runtime dependencies**. It combines fluid spring collision physics with multi-layered Frosted Glass and Google Material 3 aesthetics, delivering an inspiring start page across desktop monitors, tablets, and smartphones.

---

## ✨ Key Capabilities

### ⚡ 0ms Boot & 100% Offline-First Architecture
- **Stale-While-Revalidate Service Worker:** Boots instantly from local cache even without internet. Silent background synchronization keeps components updated.
- **Persistent Local State:** Widgets, custom skins, notes, tasks, weather forecasts, and market history persist reliably in `localStorage`.
- **Zero Framework Overhead:** No heavy bundles or render lags — fluid 60/120 FPS animations on all devices.

### 🌦️ Open-Meteo Live Weather & Offline Forecast
- **Accurate Real-Time Forecasting:** Powered by the open-source Open-Meteo API (identical to Breezy Weather accuracy) with zero API keys required.
- **7-Day Offline Storage:** Stores a full week of high/low temperatures, weather codes, and precipitation probability locally.
- **Worldwide City Search:** Integrated geocoding search for every city, capital, and province worldwide with coordinate auto-resolution.

### 🎨 3-Card Design System & Customization
- **Glass (Default: Tinted):** Choose between **Tinted** (clear 80% dark translucent tint with zero blur overhead) and **Frosted** (lightweight matte blur with per-widget adaptive text contrast from wallpaper luminance).
- **Material 3 (Material You):** Solid tonal surfaces with **Dark / Light** tone switch and clean elevation shadows.
- **Liquid Glass (Coming Soon):** Upcoming fluid refraction aesthetic.
- **Dual-Color Gradient Studio & IndexedDB Wallpapers:** Craft custom gradients or upload 4K wallpapers stored reliably in IndexedDB without filling `localStorage` quota.

### 🧩 ProSpace Fluid Matrix Engine (v2.0 LTS)
- **Fixed-Frame 1:1 Square Grid:** Consistent square cells across desktop, tablet, and mobile; changing Grid Scale or Gap never breaks frame bounds, with smart overflow auto-hide.
- **Locality-First Collision Cascade:** Continuous live collision resolution with downward displacement and mutual swapping — widgets never overlap or deadlock.
- **Universal Pointer Interaction:** Smooth touch, pen, and mouse gesture handling with pointer capture and hardware-accelerated animations.
- **Built-in Soft Repair & Bug Reporting:** Compact header actions in About to clear stuck UI/caches without deleting widgets, or open a pre-filled GitHub Issue with recent runtime diagnostics.

### 🗂️ Workspaces & Custom Skins Studio
- **Curated Workspaces:** Ready-to-use default setups featuring top clock, integrated search, task manager, and currency rates.
- **Multi-Slot Custom Skins:** Save and switch between personalized layouts with instant one-tap application.
- **Backup & Restore:** Export and import skin layouts as portable `.json` backup files anytime.

### 📱 Ergonomic Mobile Gestures
- **Unified Long-Press Activation:** Hold down your finger anywhere on the screen (empty wallpaper or directly on any widget) for ~400ms to instantly enter Edit Mode with haptic pulse feedback.
- **Fluid Drag & Rearrange:** Freely drag, reposition, and swap widgets across the responsive grid with instant collision adaptation.
- **Corner Resizing:** Drag corner resize handles on any widget to adjust dimensions from 1x1 compact tiles to expansive multi-column banners.
- **Retractable Bottom Shelf:** Thumb-friendly drawer for seamless browsing of widget catalog, skins, gradient studio, and appearance settings.

---

## 📦 Widgets Showcase

| Widget | Capabilities & Features |
| :--- | :--- |
| ⏰ **Clock & Date** | 12h/24h digital clock with tap-to-cycle faces (Time ↔ Date ↔ extra timezones), multi-timezone responsive world grid, Gregorian / Jalali / Hijri calendars. |
| 🔍 **Multi-Search** | Unified search bar supporting Google, Bing, DuckDuckGo, Brave, and Yandex with keyboard-aware suggestions and Pill / Spotlight / Minimal shapes. |
| 🌦️ **Live Weather** | Open-Meteo live weather, 7-day offline forecast, AQI, humidity, wind speed, and worldwide geocoding. |
| 📈 **Markets & Finance** | Live crypto (BTC, ETH, SOL, GRAM, ZEC & dynamic Binance/CoinGecko/OKX search), dynamic Forex live search via Frankfurter ECB, historical charts, USD/IRT toggle & Feed Diagnostics. |
| 🌍 **Market Sessions** | Live global trading session tracker with 8 exchanges (Sydney, Tokyo, Singapore, Hong Kong, Dubai, Frankfurt, London, New York) & overlap indicators. |
| 🔗 **Smart Shortcuts** | High-performance bookmarks with custom vector icons, cached favicons, and shape customization. |
| 📁 **Smart Folders** | Grouped shortcut collections with drag-to-merge and fast modal launching. |
| 📅 **Calendar** | Multi-calendar view supporting Gregorian, Jalali (Shamsi), and Islamic Hijri dates. |
| 📰 **News Feed** | Live tech, crypto, and general news aggregator with source filtering. |
| ⏳ **Focus Timer** | Minimalist Pomodoro timer with tap-to-set duration modal and alert chime. |
| 💬 **Daily Wisdom** | Inspiring bilingual quotes with Science, History, and Philosophy category filters. |
| 📝 **Smart Notes** | Scratchpad with debounced autosave and responsive typography. |
| ✅ **Tasks & Checklist** | Clean task organizer with completion counter, delete support, and progress bar. |
| 🧭 **Sober Tracker** | Multi-streak sobriety tracker with live popup timer, milestones, and slip history. |

---

## 🚀 Getting Started

### Method 1: Progressive Web App (PWA)
1. Open **[mr-pr0g.github.io/ProSpace](https://mr-pr0g.github.io/ProSpace/)** (or your hosted URL).
2. Click **Install ProSpace** from the header or select **Add to Home screen** in your browser menu.
3. Enjoy a full-screen, native application experience that works completely offline.

### Method 2: Browser Extension (Default New Tab)
1. Clone or download this repository:
   ```bash
   git clone https://github.com/MR-PR0G/ProSpace.git
   ```
2. In Google Chrome, Brave, or Microsoft Edge, navigate to:
   ```text
   chrome://extensions/  (or edge://extensions/)
   ```
3. Enable **Developer mode** toggle in the top-right corner.
4. Click **Load unpacked** and select the cloned `ProSpace` directory.
5. Open a new tab (`Ctrl + T` / `Cmd + T`) to launch your personalized workspace!

### Method 3: Local Development
Serve the folder with any static HTTP server:
```bash
# Using Python 3
python3 -m http.server 8080

# Using Node.js
npx serve .
```
Navigate to `http://localhost:8080` in your browser.

---

## ⌨️ Shortcuts & Gestures

| Action | Mobile Gesture | Desktop / Mouse |
| :--- | :--- | :--- |
| **Enter Edit Mode** | Long-press (~420ms) on empty background | Long-press left click on background |
| **Widget Quick Menu** | Long-press (~420ms) directly on widget | Long-press left click / Right-click context menu |
| **Exit Edit Mode** | Tap the floating **Done** button | Click **Done** / Press `Escape` |
| **Move / Reorder** | Drag widget across cells in Edit Mode | Drag widget with mouse in Edit Mode |
| **Resize Widget** | Drag bottom-right corner resize handle | Drag corner handle (turns red at limits) |
| **Delete Widget** | Drag widget into bottom-left **Delete Zone** | Drag into Delete Zone or use Modal Delete |

---

## 📄 License & Author

- **Author:** [MR Prog](https://github.com/MR-PR0G)
- **Repository:** [MR-PR0G/ProSpace](https://github.com/MR-PR0G/ProSpace)
- **License:** Distributed under the **GNU General Public License v3.0 (GNU GPLv3)**. See [LICENSE](LICENSE) for details.
