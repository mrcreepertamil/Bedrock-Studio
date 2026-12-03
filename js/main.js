const isModelMakerRoute = /^\/modelmaker\/[^/]+\/[^/]+\/?$/i.test(location.pathname);

if (isModelMakerRoute) {
  document.documentElement.style.background = "#fff";
  document.body.replaceChildren();
  document.body.style.cssText = "margin:0;min-height:100vh;background:#fff";
} else {
  await import("./folder-storage.js");
  await import("./app.js");
  await import("./model-maker.js");
  await import("./pack-inspector.js");
  await import("./project-backups.js");
}
