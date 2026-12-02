# Bedrock Studio

A browser-based creation workspace for Minecraft Bedrock resource packs and add-ons.

## Current MVP features

- Resource pack manifest generator with pack name, description, version, and minimum engine version.
- Add image and other asset files into a selected resource-pack folder.
- Optional pack icon support.
- Export resource packs as `.mcpack` files.
- Generate a paired behavior pack and resource pack starter with a configurable sample entity.
- Export the starter add-on as `.mcaddon`.
- JSON editor with validation, formatting, and download.
- Pack files are generated in the user's browser; this project does not upload user files to a Bedrock Studio server.

## Run locally

Open `index.html` in a modern browser. ZIP export uses JSZip from a CDN, so an internet connection is needed for that feature.

## Publish with GitHub Pages

1. Open the repository's **Settings**.
2. Select **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and `/(root)`, then save.
5. Wait for GitHub Pages to publish the site.

Expected URL: https://mrcreepertamil.github.io/Bedrock-Studio/

## Project status and limitations

This is an early MVP, not a complete visual add-on editor. The add-on generator creates starter manifests and a basic behavior entity JSON; it does not yet create custom geometry, animations, client entity definitions, spawn rules, recipes, or every possible Bedrock component. Always test generated packs in the Minecraft Bedrock version you target.

## Licensing

The project is intended to use a hybrid licensing approach. The repository must clearly identify which individual files or components are MIT-licensed and which are proprietary before redistribution terms are unambiguous. Until those notices are added, do not assume the entire repository is MIT-licensed.

## Disclaimer

Bedrock Studio is an independent community project. It is not an official Minecraft product and is not approved by or associated with Mojang or Microsoft.

## Hosting
This static site is deployed with Cloudflare Pages from the `main` branch.
