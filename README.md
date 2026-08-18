# AURA Pro — Interactive 3D Product Showcase

A high-performance, interactive 3D landing page and product customizer for **AURA Pro** studio headphones. Built with modern front-end web technologies featuring procedural 3D rendering, dynamic theme controls, real-time price calculations, and a built-in cart experience.

---
🔗 **Live Demo:** https://3d-product-showcase-ebon.vercel.app

## 🌟 Key Features

* **Procedural 3D Rendering (Three.js):** Custom-built 3D headphone model assembled using geometric primitives without external heavy `.gltf` assets for rapid loading times and high FPS.
* **Interactive 3D Controls:** Full 360-degree drag-to-rotate interaction, smooth damping, responsive camera fitting, and realistic multi-light setup (Key, Fill, and Rim lighting).
* **Synchronized Color Customizer:** Real-time color updates synced across the 3D canvas, dynamic image fallbacks, and UI badges.
* **Interactive Configurator:** Live price calculation engine ($299 base + dynamic add-ons, protective cases, and quantity scaling).
* **Theme Switching:** Dark/Light mode support with synchronized CSS custom properties.
* **Audio Waveform Visualizer:** Interactive HTML5 Canvas audio spectrum playback effect.
* **Full E-Commerce Workflow:** Slide-over Cart Drawer, dynamic item count badges, toast notifications, and modal lightboxes.

---

## 🛠️ Tech Stack

* **Front-End:** HTML5, CSS3 (Custom Design Tokens, Flexbox, Grid)
* **JavaScript:** Vanilla JS (ES6+)
* **3D Library:** Three.js
* **Typography:** Space Grotesk, IBM Plex Sans

---



## 📂 Project Structure

```text
├── index.html          # Main HTML structure and UI layout
├── css/
│   └── main.css        # CSS variable tokens, animations, and responsive styles
└── js/
    ├── main.js         # Core application state, UI logic, cart, and events
    └── scene3d.js      # Three.js scene creation, 3D model geometry, and lighting
