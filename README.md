# Bedrock Studio

**Bedrock Studio** is a browser-based workspace for creating and inspecting Minecraft Bedrock resource packs and add-ons. It is an independent community project and is not an official Minecraft product.

The application is a static website. Pack creation, project editing, and backup files are processed in your browser; Bedrock Studio does not need to upload your project files to its own server.

## Current tools

- **Resource Pack Maker** — create a resource-pack manifest, add assets and an optional pack icon, browse vanilla textures for replacement, and export a `.mcpack`.
- **Add-on Workspace** — organize Behavior Pack and Resource Pack files in projects, start from entity/block/feature templates, edit JSON and JavaScript files, and export a paired `.mcaddon`.
- **Entity and Block tools** — generate starter add-on files for custom entities and blocks.
- **World-generation tools** — create feature and feature-rule JSON for world-generation experiments.
- **JSON Editor** — edit, format, validate, preview, and download JSON.
- **Pack Inspector** — inspect `.mcpack`, `.mcaddon`, and ZIP archives; review manifests, UUIDs, dependencies, JSON syntax, and file inventory.
- **Visual scripting** — assemble supported event/action blocks and generate starter Script API code.
- **3D Model Maker** — a Blockbench-inspired workspace with an outliner, central 3D viewport, transform tools, bone properties, face UVs, pixel texture painting, animation clips/keyframes, and Bedrock geometry/animation/resource-pack exports. Named workspaces use routes like `/modelmaker/project-name/model-name` and autosave separately in browser storage.
- **Project backup and restore** — export add-on projects and all named Model Maker workspaces into a JSON backup, then merge or restore that backup in the browser.
- **Folder storage** — where supported by the browser, save project files and exports to a user-selected local folder.

Feature coverage and Minecraft compatibility vary by tool. Treat generated files as starting points and test them in the exact Bedrock version and platform you target.

## Run locally

1. Download or clone this repository.
2. Serve the repository root with a local web server.
3. Open the local URL in a modern browser.

The app uses JavaScript modules and dynamic imports, so serving it over HTTP is more reliable than opening `index.html` directly with a `file://` URL. ZIP packaging uses JSZip from a CDN, and the 3D editor loads Three.js modules; those features need an internet connection unless the dependencies are hosted locally.

## Hosting

The project is configured for deployment with **Cloudflare Pages** from the `main` branch. The live site is:

https://bedrockstudio.pages.dev/

## Data and privacy

- Add-on projects and Model Maker state are stored in browser storage unless you use the optional folder-storage feature.
- Browser storage can be cleared by the browser or operating system. Export backups regularly if your projects matter.
- Folder access is optional and depends on browser support and permissions.
- Project backup files may contain your project source and model textures. Store and share them accordingly.

## Development notes

- Main page: `index.html`
- Application entry point: `js/main.js`
- Main application logic: `js/app.js`
- 3D Model Maker: `js/model-maker.js`
- Pack Inspector: `js/pack-inspector.js`
- Folder storage: `js/folder-storage.js`
- Project backup/restore: `js/project-backups.js`

The application is currently a client-side toolset, not a full replacement for Minecraft's official development documentation or a complete game-runtime debugger.

## Licensing

The repository has used a hybrid licensing intention. Check the individual file/component notices before reusing or redistributing code; do not assume every part of the repository has identical licensing terms.

## Disclaimer

Minecraft is a trademark of Microsoft. Bedrock Studio is an independent community project and is not approved by, affiliated with, or associated with Mojang or Microsoft.
