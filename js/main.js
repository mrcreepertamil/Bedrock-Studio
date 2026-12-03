await import("./folder-storage.js");
await import("./app.js");

// These modules only register their own editor UI and can initialize together.
// Keep app.js first because Pixel Editor uses its vanilla-texture API.
await Promise.all([
  import("./model-maker.js"),
  import("./pixel-editor.js"),
  import("./pack-inspector.js"),
  import("./project-backups.js")
]);
