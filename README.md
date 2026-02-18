# Sensai WebSpatial

React + TypeScript + Vite project with [WebSpatial](https://webspatial.dev) for visionOS.

## WebSpatial (visionOS) on Mac

**Prerequisites**

- Mac with Xcode and **visionOS Simulator** (Xcode → Settings → Components → Platform Support).
- Node.js and npm.

**Run in visionOS Simulator**

1. Start the WebSpatial dev server (in one terminal):

   ```bash
   npm run dev:avp
   ```

   Note the URL (e.g. `http://localhost:5173/webspatial/avp/`).

2. In another terminal, run the builder so it launches the simulator and loads that URL:

   ```bash
   XR_DEV_SERVER=http://localhost:5173/webspatial/avp/ npm run run:avp
   ```

   If your dev server uses a different port, set `XR_DEV_SERVER` to that base (e.g. `http://localhost:3000/webspatial/avp/`).

**Other scripts**

- `npm run dev` – regular browser dev server (no WebSpatial).
- `npm run build` / `npm run build:avp` – production build (web / visionOS).
- For signed visionOS builds and publish, use `webspatial-builder build` and `webspatial-builder publish` with `--bundle-id`, `--teamId`, etc. See [WebSpatial Builder docs](https://webspatial.dev/docs/development-guide/enabling-webspatial-in-web-projects/step-2-add-build-tool-for-packaged-webspatial-apps).

## Run on Meta Quest (as a normal web app)

**Important:** The WebSpatial SDK currently supports **visionOS only**. Meta Quest is [planned but not yet supported](https://webspatial.dev/docs/development-guide/web-projects-that-support-webspatial). You cannot get WebSpatial’s spatial/VR features on Quest with this stack.

You **can** run this app on your Quest as a **regular 2D web app** in the Quest browser:

1. **Build the app**
   ```bash
   npm run build
   ```

2. **Serve the build** so the Quest can reach it. Options:
   - **Same Wi‑Fi, from your Mac:** run `npm run preview:lan` (binds to your network). In the terminal you’ll see a `Local` URL like `http://192.168.x.x:4173` — open that exact URL in the Quest browser.
   - **Deploy somewhere:** upload the `dist/` folder to any static host (Vercel, Netlify, GitHub Pages, etc.) and use that URL.

3. **On the Quest:** put on the headset → open **Meta Quest Browser** (or Browser) → go to the URL from step 2.

You’ll see the same React UI as in a desktop browser; it won’t use WebSpatial’s spatial features because those only work inside the WebSpatial app shell on visionOS.

For **native VR/WebXR on Quest**, you’d use a different stack (e.g. [WebXR](https://developer.mozilla.org/en-US/docs/Web/API/WebXR_Device_API) with Three.js, A-Frame, or React Three Fiber) in the Quest browser or as a native app.

---

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
