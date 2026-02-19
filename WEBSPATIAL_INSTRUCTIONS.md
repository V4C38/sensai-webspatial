WebSpatial Developer Cheat Sheet

WebSpatial is a set of spatial APIs built on top of the mainstream web ecosystem (HTML/CSS/JS) to bring spatial capabilities to web apps while maintaining cross-platform compatibility. The current WebSpatial SDK provides out-of-the-box support for React projects.

1. Project Setup & Configuration
To integrate WebSpatial into a modern React project (e.g., React + Vite + TypeScript), you need specific dependencies and configuration adjustments.

Dependencies
Install the required packages:

Bash
npm install --save @webspatial/react-sdk @webspatial/core-sdk @google/model-viewer three
npm install --save-dev @webspatial/builder @webspatial/platform-visionos @webspatial/vite-plugin vite-plugin-html
TypeScript Config (tsconfig.app.json / tsconfig.node.json)
Modify your compiler options to use the WebSpatial JSX import source:

JSON
{
  "compilerOptions": {
    "jsxImportSource": "@webspatial/react-sdk"
  }
}
Vite Config (vite.config.ts)
Add the WebSpatial Vite plugin and inject the XR_ENV environment variable into the HTML:
+1

TypeScript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import webSpatial from "@webspatial/vite-plugin";
import { createHtmlPlugin } from "vite-plugin-html";

export default defineConfig({
  plugins: [
    react(),
    webSpatial(),
    createHtmlPlugin({
      inject: {
        data: {
          XR_ENV: process.env.XR_ENV,
        },
      },
    }),
  ],
});
Development & Packaging Commands
Run the development server for WebSpatial output:

Bash
XR_ENV=avp npm run dev
Package and run the app in the visionOS simulator (replace the URL with your Vite dev server URL):

Bash
npx webspatial-builder run --base=http://localhost:5175/webspatial/avp
2. Spatializing HTML Elements
To use spatial APIs on an HTML element, it must be marked as "spatialized" using a temporary flag. There are three ways to do this:
+1

HTML Attribute: <div enable-xr>

Class Name: <div className="__enableXr__">

Inline Style: <div style={{ enableXr: true }}>

These markers ensure cross-platform compatibility; the elements fall back to standard HTML in regular browsers.

3. WebSpatial CSS APIs
Once an element is spatialized, you can use WebSpatial-specific CSS properties for materials and 3D positioning.

Material Backgrounds
WebSpatial allows scenes and elements to render translucent materials against the surrounding spatial environment.


Property: --xr-background-material 


Values: * none: Fallback to default webpage background.


transparent: Fully transparent material, making elements float. Note: Spatialized elements default to transparent.
+1


translucent: The default translucent material effect.
+1


regular, thick, thin: Additional material variations for layering.

To make an entire Window Scene fully transparent, modify the <html> element based on the environment:

HTML
<%- XR_ENV === 'avp' ? `<html lang="en" class="is-spatial">` : `<html lang="en">` %>
CSS
/* In global CSS */
html.is-spatial {
  background-color: transparent;
  --xr-background-material: transparent;
}
Elevating Elements (Z-Axis)
Spatialized elements can be moved forward into 3D space.

Using --xr-back:
To use this property, the element must be taken out of the standard static layout flow using position: relative, position: absolute, or position: fixed.
+2

The --xr-back property accepts unit-less integers representing physical-space units (pt) along the Z-axis.

CSS
.elevated-card {
  position: relative; /* or absolute/fixed */
  --xr-back: 50; 
}
Using CSS Transforms:
Spatialized elements support genuine 3D CSS transforms (projected into 3D space rather than flattened):


translateZ(), translate3d(): Displacement along the Z-axis.


rotateX(), rotateY(), rotate3d(): 3D rotation.


scaleZ(), scale3d(): Z-axis scaling.

Stacking Order
For spatialized elements on the same plane where standard z-index fails to apply, use the transitional API --xr-z-index (accepts an integer) to control the overlapping hierarchy.

Dynamic Layout Monitoring
If an element's X/Y layout changes dynamically (e.g., a sibling unmounts in React), the SDK must be notified. Add the enable-xr-monitor attribute to a parent container to auto-detect and update positions.

JavaScript
<div enable-xr-monitor>
  {showCard && <div>First Card</div>}
  <div enable-xr>Second Card</div>
</div>
4. Interaction
Interactions utilize the OS's Natural Interaction (eye-hand tracking).


Hover Effects: During the eye-gaze (selection) phase, no JS events fire. The OS handles highlighting natively.


Interaction Regions: To enable the system Hover Effect, elements must either be native interactive elements (<button>, <a>, <input>) or explicitly have cursor: pointer set in their CSS.

5. Scene Management
A WebSpatial app consists of multiple Scenes managed as standard web window containers.
+1

The Start Scene
Configured entirely via the Web App Manifest (manifest.webmanifest).

JSON
{
  "start_url": "/",
  "xr_main_scene": {
    "default_size": {
      "width": 500,
      "height": 1000
    }
  }
}
Opening New Scenes
Use standard DOM APIs (window.open or <a target="_blank">) to launch new scenes. Give the scene a specific target name to manage it programmatically.

Initializing Scene Properties
Because scene windows are managed by the spatial OS, you must declare their initial size before they open. WebSpatial provides two React SDK hooks for this:

1. initScene (Called from the parent window before opening):
+1

JavaScript
import { initScene } from "@webspatial/react-sdk";

initScene("secondSceneName", (prevConfig) => ({
  ...prevConfig,
  defaultSize: { width: 900, height: 700 },
}));
window.open("/second-page", "secondSceneName");
2. window.xrCurrentSceneDefaults (Called from the child window):
Use this inside the newly opened page to define its own initial size while the OS briefly holds it in a "waiting state".
+1

JavaScript
window.xrCurrentSceneDefaults = async (defaultConfig) => {
  return {
    ...defaultConfig,
    defaultSize: { width: 800, height: 600 },
  };
};