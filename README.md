# NexusEvents — Full Event Management System

A unified Club & Campus Event Management System with an interactive Three.js 3D WebGL background, Participant Portal, and Admin Dashboard (**Admin: Asmit**).

## Project Structure

- `index.html` — Main HTML structure, navigation, modals, and CDN imports (Tailwind CSS, Three.js, Chart.js, Lucide Icons).
- `styles.css` — Custom glassmorphism styles, 3D canvas positioning, scrollbars, and animations.
- `app.js` — Three.js 3D background engine, `localStorage` state management, Participant & Admin rendering, auto-waitlist promotion, CSV export, and Chart.js analytics.

## How to Run Locally

Open `index.html` directly in any modern browser, or run a local static server:

```bash
npx serve .
```

## Deploy to Vercel / GitHub

1. Push `index.html`, `styles.css`, `app.js`, and `README.md` to a GitHub repository.
2. Import the repository in Vercel (Framework Preset: **Other**, Output Directory: `.`) and click **Deploy**.
