(function () {
  "use strict";

  const PROJECTS_KEY = "bedrock-studio-addon-projects";
  const MODEL_KEY = "bedrock_studio_model_maker_v2";
  const MODEL_PREFIX = "bedrock_studio_model_maker_v2:";
  const BACKUP_FORMAT = "bedrock-studio-backup";
  const BACKUP_VERSION = 1;
  const MAX_BACKUP_BYTES = 50 * 1024 * 1024;

  function readProjects() {
    try {
      const value = JSON.parse(localStorage.getItem(PROJECTS_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (error) {
      throw new Error("Your saved add-on project data could not be read. Export is paused to protect it.");
    }
  }

  function validateProject(project, index) {
    if (!project || typeof project !== "object" || typeof project.id !== "string" ||
        typeof project.name !== "string" || !Array.isArray(project.files)) {
      throw new Error("Project " + (index + 1) + " has an invalid structure.");
    }
    project.files.forEach((file, fileIndex) => {
      if (!file || typeof file !== "object" || typeof file.id !== "string" ||
          typeof file.path !== "string" || typeof file.content !== "string" ||
          !["Behavior_Pack", "Resource_Pack"].includes(file.pack)) {
        throw new Error("A file in project \"" + project.name + "\" (file " + (fileIndex + 1) + ") is invalid.");
      }
    });
  }

  function validateBackup(data) {
    if (!data || data.format !== BACKUP_FORMAT || data.version !== BACKUP_VERSION ||
        !Array.isArray(data.addonProjects)) {
      throw new Error("This file is not a supported Bedrock Studio backup.");
    }
    data.addonProjects.forEach(validateProject);
    const checkModel = (workspace, label) => {
      if (!workspace || typeof workspace !== "object" ||
          (workspace.bones !== undefined && !Array.isArray(workspace.bones)) ||
          (workspace.clips !== undefined && !Array.isArray(workspace.clips))) {
        throw new Error("The " + label + " in this backup is invalid.");
      }
    };
    if (data.modelWorkspace !== null && data.modelWorkspace !== undefined) checkModel(data.modelWorkspace, "model workspace");
    if (data.modelWorkspaces !== undefined) {
      if (!data.modelWorkspaces || typeof data.modelWorkspaces !== "object" || Array.isArray(data.modelWorkspaces)) {
        throw new Error("The model workspace collection in this backup is invalid.");
      }
      Object.entries(data.modelWorkspaces).forEach(([key, workspace]) => {
        if (key !== MODEL_KEY && !key.startsWith(MODEL_PREFIX)) throw new Error("A model workspace has an unsupported storage key.");
        checkModel(workspace, "model workspace");
      });
    }
    return data;
  }

  function downloadBackup() {
    let projects;
    try {
      projects = readProjects();
      projects.forEach(validateProject);
    } catch (error) {
      setStatus(error.message, true);
      return;
    }

    let modelWorkspace = null;
    const modelWorkspaces = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key === MODEL_KEY || key.startsWith(MODEL_PREFIX)) {
          const saved = localStorage.getItem(key);
          if (saved) modelWorkspaces[key] = JSON.parse(saved);
        }
      }
      modelWorkspace = modelWorkspaces[MODEL_KEY] || null;
    } catch (error) {
      setStatus("A Model Maker workspace could not be read. No backup was created.", true);
      return;
    }

    const backup = {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      app: "Bedrock Studio",
      exportedAt: new Date().toISOString(),
      addonProjects: projects,
      modelWorkspace,
      modelWorkspaces
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "bedrock-studio-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    setStatus("Backup exported. Keep a copy somewhere safe.");
  }

  function setStatus(message, isError) {
    const status = document.getElementById("bs-backup-status");
    if (!status) return;
    status.textContent = message;
    status.dataset.state = isError ? "error" : "success";
  }

  function importBackup(file) {
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      setStatus("That backup is larger than the 50 MB import limit.", true);
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setStatus("The selected backup could not be read.", true);
    reader.onload = () => {
      let backup;
      try {
        backup = validateBackup(JSON.parse(String(reader.result || "")));
      } catch (error) {
        setStatus(error.message || "The backup file is invalid.", true);
        return;
      }

      const mode = document.getElementById("bs-backup-mode").value;
      let nextProjects;
      try {
        const current = readProjects();
        if (mode === "replace") {
          if (!window.confirm("Replace all add-on projects and Model Maker workspaces saved in this browser with the backup? This cannot be undone.")) return;
          nextProjects = backup.addonProjects;
        } else {
          const byId = new Map(current.map(project => [project.id, project]));
          backup.addonProjects.forEach(project => byId.set(project.id, project));
          nextProjects = Array.from(byId.values());
          const modelCount = Object.keys(backup.modelWorkspaces || {}).length + (backup.modelWorkspace && !backup.modelWorkspaces ? 1 : 0);
          if (!window.confirm("Merge " + backup.addonProjects.length + " add-on project(s) and " + modelCount + " model workspace(s) with your current data? Matching project IDs and model URLs will be updated.")) return;
        }

        const previous = new Map();
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key === PROJECTS_KEY || key === MODEL_KEY || key.startsWith(MODEL_PREFIX)) previous.set(key, localStorage.getItem(key));
        }
        try {
          localStorage.setItem(PROJECTS_KEY, JSON.stringify(nextProjects));
          if (mode === "replace") {
            Array.from(previous.keys()).forEach(key => {
              if (key === MODEL_KEY || key.startsWith(MODEL_PREFIX)) localStorage.removeItem(key);
            });
          }
          const modelWorkspaces = { ...(backup.modelWorkspaces || {}) };
          if (backup.modelWorkspace && !modelWorkspaces[MODEL_KEY]) modelWorkspaces[MODEL_KEY] = backup.modelWorkspace;
          Object.entries(modelWorkspaces).forEach(([key, workspace]) => localStorage.setItem(key, JSON.stringify(workspace)));
        } catch (error) {
          const currentKeys = [];
          for (let i = 0; i < localStorage.length; i++) currentKeys.push(localStorage.key(i));
          currentKeys.forEach(key => {
            if (key === PROJECTS_KEY || key === MODEL_KEY || key.startsWith(MODEL_PREFIX)) localStorage.removeItem(key);
          });
          previous.forEach((value, key) => localStorage.setItem(key, value));
          throw new Error("There is not enough browser storage space to restore this backup. Your existing data was kept.");
        }
        setStatus("Backup restored. Reloading Bedrock Studio…");
        setTimeout(() => window.location.reload(), 700);
      } catch (error) {
        setStatus(error.message || "The backup could not be restored.", true);
      }
    };
    reader.readAsText(file);
  }

  function mountBackupPanel() {
    const home = document.getElementById("addon-home");
    if (!home || document.getElementById("bs-backup-panel")) return;
    const panel = document.createElement("section");
    panel.className = "panel";
    panel.id = "bs-backup-panel";
    panel.innerHTML = [
      "<h2>Project backup & restore</h2>",
      '<p class="hint">Export your add-on projects and all named 3D Model Maker workspaces to a JSON backup, or restore them on this browser.</p>',
      '<div class="row" style="align-items:end;flex-wrap:wrap">',
      '<div class="field" style="min-width:180px"><label for="bs-backup-mode">Import mode</label><select id="bs-backup-mode"><option value="merge">Merge with existing projects</option><option value="replace">Replace existing projects</option></select></div>',
      '<div class="actions" style="margin-top:0"><button class="btn primary" id="bs-backup-export" type="button">↓ Export backup</button><button class="btn" id="bs-backup-import" type="button">↑ Import backup</button></div>',
      "</div>",
      '<input id="bs-backup-file" type="file" accept=".json,application/json" hidden>',
      '<p id="bs-backup-status" class="hint" role="status" aria-live="polite">Backups stay in your browser until you export the file.</p>'
    ].join("");
    const recent = document.getElementById("recent-projects");
    const recentPanel = recent && recent.closest(".panel");
    home.insertBefore(panel, recentPanel || home.lastElementChild);
    document.getElementById("bs-backup-export").addEventListener("click", downloadBackup);
    document.getElementById("bs-backup-import").addEventListener("click", () => document.getElementById("bs-backup-file").click());
    document.getElementById("bs-backup-file").addEventListener("change", event => {
      importBackup(event.target.files && event.target.files[0]);
      event.target.value = "";
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountBackupPanel, { once: true });
  } else {
    mountBackupPanel();
  }
})();