# Blockbench integration

Bedrock Studio's Model Maker now embeds the Blockbench web editor from the
[MrCreeperMC Blockbench fork](https://github.com/mrcreepertamil/blockbench).

## Source and license

- Source repository: https://github.com/mrcreepertamil/blockbench
- Pinned source commit: `a9603c8f144de07ef2fad03102fe0ef648ff014e`
- License: GPL-3.0-or-later
- The build publishes the corresponding Blockbench source and its `LICENSE.MD`
  under `/blockbench/`, alongside the generated web bundle.

## Build

Cloudflare Pages runs `node build-blockbench.mjs`. The script checks out the
pinned commit, installs the fork's locked dependencies, runs
`npm run build-web`, and copies the web app and source into `/blockbench/`.
The output directory remains the Bedrock Studio repository root.

To use a newer version of the fork, update the pinned commit in
`build-blockbench.mjs` and verify that the web build succeeds.

## Using the editor

Open Model Maker in Bedrock Studio. Blockbench runs in the embedded editor;
its own project tabs, modeling, UV, texture, animation, and Bedrock export
features are available there. Export Bedrock geometry or other files from
Blockbench and then import them into the relevant Bedrock Studio maker.
