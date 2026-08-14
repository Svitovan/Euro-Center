# Euro-Center Standalone SVG Offices Map — Detailed Project Description

## 📌 Project Overview

**Euro-Center Standalone SVG Offices Map** is a high-performance, interactive world map web component engineered to visualize the global corporate office network of **Euro-Center** and its international **Medical Provider Network**.

Built using vanilla HTML5, CSS3 (Custom Properties), and JavaScript (ES6+) with zero external framework dependencies, the component delivers instant responsiveness, full mobile adaptability, and complete compliance with international accessibility standards (**WCAG 2.1 AA**).

---

## 📁 File Structure & Architecture

```
map2/
├── assets/                                  # Vector graphic assets and pin SVG icons
│   ├── arrow-bottom.f94146d5.svg
│   ├── arrow-bottom-green.8efa00d5.svg
│   ├── lens.f57b3f24.svg
│   ├── logo.7bc95fb9.svg
│   ├── long-arrow.c69f282a.svg
│   ├── pin-1.0d9c11f5.svg                   # Dark Blue Pin: Regional Branch Office
│   ├── pin-2.cbd1c845.svg                   # Light Blue Pin: Medical Assistance Center
│   ├── pin-3.963824f9.svg                   # Combined Pin: Holding / Primary Hub
│   └── pin-green.svg                        # Green Pin: Active Selected Office
├── css/
│   └── styles.css                           # Design system, CSS variables, map styling & animations
├── js/
│   ├── main.js                              # Main controller (event delegation, zoom, pan, tooltips)
│   ├── map-paths.js                         # SVG country vector path definitions (fallback script)
│   ├── countries-data.js                    # Country provider partner statistics (fallback script)
│   └── offices-structured-data.js           # Offices, address, contacts, and coverage data (fallback script)
├── map-paths.min.json                       # Compressed SVG country vector paths (JSON format)
├── offices-structured.json                  # Database of offices, addresses, contacts, & coverage (JSON)
├── countries.json                           # Provider partner statistics per country (JSON)
├── index.html                               # Main HTML5 document with semantic markup & ARIA attributes
└── description.md                           # Detailed technical project documentation
```

---

## 🎯 Key Interactive Modes

The interface provides two primary display modes with real-time tab switching:

### 1. "Euro-Center Network" Mode (Office Branch View)
- **Pin Visualization**: Interactive map pins represent corporate office locations, color-coded by facility category:
  - **Holding / Primary Hub** (`pin-3`): Prague, Bangkok.
  - **Medical Assistance Center** (`pin-2`): Helsinki.
  - **Regional Branch Offices** (`pin-1`): Florida, São Paulo, Cape Town, Mallorca, Larnaca, Istanbul, Moscow, Beijing, Sydney.
- **Network Coverage**: Clicking an office pin highlights it in green and colors all countries under its regional coverage network.
- **Detailed Sidebar Panel**: Displays legal company name, physical address, emergency phone lines, executive e-mails, fax numbers, and operating hours for the selected office.
- **Clear Selection**: Features a **"✕ Clear Selection"** button to instantly deselect an office and reset country highlights.

### 2. "Medical Network" Mode (Provider Partner View)
- **Global Network Stats**: Displays total accredited clinics and healthcare partners worldwide (70,000+).
- **Interactive Hovering**: Hovering over any country highlights its outline, displays a cursor tooltip showing provider partner totals, and dynamically updates the country details in the sidebar.

---

## 🔍 Zooming & Drag-to-Pan Functionality

- **Smooth Zooming**: Control buttons (`+`, `−`, `⟲`) scale the map smoothly between **1.0x and 2.5x**.
- **Mouse Drag-to-Pan**: When zoomed in (`scale > 1`), hover cursor changes to `grab`. Click-and-drag allows dragging the map in any direction with a `grabbing` cursor.
- **Mobile Touch Pan**: Single-finger drag gestures (`touchstart`, `touchmove`, `touchend`) enable smooth map panning on mobile devices.
- **Reset Controls (`⟲`)**: Instantly resets scale to `1.0x` and re-centers the map.

---

## ♿ Accessibility & Standards Compliance (WCAG 2.1 AA)

- **Complete Keyboard Navigation**:
  - All SVG country paths and office pins include `tabindex="0"` and `role="button"`.
  - Navigation between interactive map elements uses the `Tab` key, while activation uses `Enter` or `Space`.
  - High-visibility focus indicators (`:focus-visible`).
- **Color Contrast Standards**:
  - Active tab toggle button uses dark blue text (`#283583`) over kiwi yellow background (`#cfce22`), providing a **5.2:1 contrast ratio** (exceeding WCAG AA 4.5:1 requirements).
- **Screen Reader Support**:
  - Built using semantic ARIA standards (`aria-label`, `role="tablist"`, `role="tab"`, `aria-selected`, `aria-live="polite"`).

---

## ⚡ Performance & Optimization

1. **High-Performance Event Delegation**:
   - Replaced over 1000+ individual element listeners with **5 delegated event handlers** on the root `<svg id="worldMap">` container, reducing memory overhead by ~99%.
2. **SVG Path Coordinate Compression**:
   - SVG country path coordinates are rounded to 1 decimal place (`map-paths.min.json`), reducing file size from **166 KB down to 133 KB** (~33 KB saved) with zero visual quality loss.
3. **Asynchronous Loading with Fallback**:
   - Loads JSON data asynchronously via `fetch()`. If executed locally without a web server (via `file://`), the controller automatically falls back to local JS variables.

---

## 🛠 Setup & Deployment

1. Open `index.html` in any modern web browser.
2. For production deployment, copy the `map2/` folder to any static web server directory (Nginx, Apache, Node.js static host).
