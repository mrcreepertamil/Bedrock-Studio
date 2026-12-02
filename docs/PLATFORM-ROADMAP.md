# Bedrock Studio Platform 2.0 Roadmap

This roadmap keeps Bedrock Studio focused on Minecraft Bedrock creation. It is a plan, not a claim that every listed feature already exists.

## Principles

1. **Protect projects first.** Saving, backup, restore, and export reliability take priority over adding more generators.
2. **Keep outputs transparent.** Show the files an operation will create and explain what still needs manual setup.
3. **Validate against explicit targets.** Minecraft version and platform assumptions should be visible rather than silently guessed.
4. **Keep the browser-first workflow.** Core editing should work without a Bedrock Studio account or server upload.
5. **Make tools work together.** A model, texture, animation, and entity setup should have a clear path into one add-on project.
6. **Preserve existing projects.** Migrations must be reversible and must not silently replace pack identities or user files.

## Phase 1 — Reliability and foundations

- [x] Add JSON backup and restore for add-on projects and Model Maker workspace.
- [x] Support merge and replace restore modes with validation and a size limit.
- [x] Refresh the README so it reflects the current toolset and hosting.
- [ ] Add automated smoke tests for core generators and archive exports.
- [ ] Add a shared error/reporting pattern instead of relying only on alerts and status text.
- [ ] Add explicit storage status, quota warnings, and backup reminders.
- [ ] Add a project schema version and safe migrations for future changes.

**Exit criteria:** projects can be exported, restored, and validated without losing existing browser data; core export flows have repeatable tests.

## Phase 2 — Unified project workspace

- [ ] Import existing `.mcpack`, `.mcaddon`, and ZIP archives into editable projects.
- [ ] Add project templates and duplicate/rename actions.
- [ ] Add file-tree operations: folders, move, rename, duplicate, and multi-file delete.
- [ ] Add autosave state indicators and recovery from interrupted edits.
- [ ] Preserve manifest UUIDs when updating an existing pack; provide an explicit regenerate action.
- [ ] Add project-level export previews and a clear list of generated files.

**Exit criteria:** a creator can import, edit, back up, and re-export an existing project without manually rebuilding its folder structure.

## Phase 3 — Add-on and scripting tools

- [ ] Expand item, entity, block, recipe, loot-table, spawn-rule, and attachable workflows.
- [ ] Add an animation-controller editor and connect it to entity client definitions.
- [ ] Improve JavaScript editing with syntax highlighting, diagnostics, and Script API version guidance.
- [ ] Expand visual scripting with typed events/actions and clearer generated-code previews.
- [ ] Add reusable component presets and editable starter templates.

**Exit criteria:** generated add-ons have their related behavior/resource files connected and explain any remaining manual setup.

## Phase 4 — 3D Model Maker

- [ ] Add model project import/export and a documented interchange format.
- [ ] Improve hierarchy editing, multi-select, duplicate/mirror, and transform tools.
- [ ] Improve UV editing and texture painting workflows.
- [ ] Add keyframe copy/paste, interpolation controls, and timeline editing.
- [ ] Export a complete entity-ready set of geometry, textures, animations, animation controllers, and client entity references where supported.
- [ ] Add compatibility checks for geometry and animation format versions.

**Exit criteria:** a model can move from the editor into a sample entity pack with minimal manual file wiring.

## Phase 5 — Resource Pack Studio

- [ ] Add dedicated texture editing and sprite-sheet animation tools.
- [ ] Add sound and particle asset organization.
- [ ] Add a resource-pack file browser with preview and replacement safeguards.
- [ ] Add generated asset manifests and dependency checks.
- [ ] Make vanilla asset browsing resilient to upstream repository changes.

**Exit criteria:** asset workflows produce correctly located files and clearly report missing references.

## Phase 6 — Validation, testing, and release quality

- [ ] Validate pack manifests, UUID uniqueness, dependencies, module types, and version arrays.
- [ ] Check common file references: textures, geometry, animations, controllers, sounds, and identifiers.
- [ ] Make validation rules target-version aware and label uncertain checks.
- [ ] Add safe fixes with before/after previews; never silently rewrite user files.
- [ ] Test exports by reopening them with the Pack Inspector.
- [ ] Add mobile/tablet regression checks and accessibility checks.

**Exit criteria:** each release has a documented compatibility target and a repeatable test checklist.

## Suggested build order

1. Reliability and tests.
2. Import/export and project workspace.
3. Complete model-to-entity workflow.
4. Validation engine.
5. Add-on and scripting expansion.
6. Resource Pack Studio expansion.

The order prioritizes protecting user work and completing end-to-end creation flows before adding more isolated tools.
