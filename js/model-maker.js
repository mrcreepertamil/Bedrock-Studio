const MODEL_STORAGE_KEY = "bedrock_studio_model_maker_v1";
const byId = (id) => document.getElementById(id);
let parts = [];
let selectedId = null;
let textureFile = null;
let renderer = null;
let scene = null;
let camera = null;
let controls = null;
let rootGroup = null;
let resizeObserver = null;
let three = null;
let orbitControls = null;
let nextPart = 1;
const palette = [0x82c98a,0x73a9d8,0xd4a66b,0xb38bd8,0x64c7bc,0xd17e83,0xb9c77a];

function safeToken(value, fallback) {
  const cleaned = String(value || "").toLowerCase().replace(/[^a-z0-9_]/g, "_").replace(/^_+|_+$/g, "").slice(0, 48);
  return cleaned || fallback;
}
function makeId() {
  return "part_" + Math.random().toString(36).slice(2, 10);
}
function currentPart() {
  return parts.find((part) => part.id === selectedId) || null;
}
function setStatus(message) {
  const el = byId("mm-scene-status");
  if (el) el.textContent = message;
}
function persist() {
  try {
    localStorage.setItem(MODEL_STORAGE_KEY, JSON.stringify({
      parts,
      selectedId,
      name: byId("mm-name").value,
      namespace: byId("mm-namespace").value,
      identifier: byId("mm-identifier").value,
      textureWidth: byId("mm-tex-width").value,
      textureHeight: byId("mm-tex-height").value
    }));
  } catch (error) {}
}
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(MODEL_STORAGE_KEY) || "null");
    if (!saved) return;
    if (Array.isArray(saved.parts)) parts = saved.parts;
    if (saved.name) byId("mm-name").value = saved.name;
    if (saved.namespace) byId("mm-namespace").value = saved.namespace;
    if (saved.identifier) byId("mm-identifier").value = saved.identifier;
    if (saved.textureWidth) byId("mm-tex-width").value = saved.textureWidth;
    if (saved.textureHeight) byId("mm-tex-height").value = saved.textureHeight;
    selectedId = parts.some((part) => part.id === saved.selectedId) ? saved.selectedId : (parts[0] && parts[0].id) || null;
    nextPart = parts.length + 1;
  } catch (error) {
    parts = [];
    selectedId = null;
  }
}
function addPart(source) {
  const base = source || {name:"cube_" + nextPart, origin:[(parts.length % 4) * 5 - 2,0,-2 - Math.floor(parts.length / 4) * 5], size:[4,4,4], uv:[0,0], color:palette[(nextPart-1)%palette.length]};
  const part = {
    id:makeId(),
    name:base.name || "cube_" + nextPart,
    origin:Array.isArray(base.origin) ? base.origin.slice(0,3) : [-2,0,-2],
    size:Array.isArray(base.size) ? base.size.slice(0,3) : [4,4,4],
    uv:Array.isArray(base.uv) ? base.uv.slice(0,2) : [0,0],
    color:base.color || palette[(nextPart-1)%palette.length]
  };
  parts.push(part);
  selectedId = part.id;
  nextPart++;
  renderParts();
  syncSelected();
  drawScene();
  persist();
  setStatus(parts.length + " model part" + (parts.length === 1 ? "" : "s") + " in scene.");
}
function renderParts() {
  const root = byId("mm-parts");
  root.innerHTML = "";
  if (!parts.length) {
    root.innerHTML = '<p class="hint">Add a cube to start building.</p>';
    return;
  }
  parts.forEach((part, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "model-part" + (part.id === selectedId ? " active" : "");
    const label = document.createElement("span");
    label.textContent = part.name;
    const detail = document.createElement("small");
    detail.textContent = " " + part.size.join(" × ");
    button.append(label, detail);
    button.addEventListener("click", () => {
      selectedId = part.id;
      renderParts();
      syncSelected();
      drawScene();
      persist();
    });
    root.append(button);
  });
}
function setInput(id, value, disabled) {
  const input = byId(id);
  input.value = value;
  input.disabled = !!disabled;
}
function syncSelected() {
  const part = currentPart();
  const ids = ["mm-part-name","mm-x","mm-y","mm-z","mm-sx","mm-sy","mm-sz","mm-uvx","mm-uvy"];
  ids.forEach((id) => byId(id).disabled = !part);
  byId("mm-selected-name").textContent = part ? part.name : "NO SELECTION";
  if (!part) return;
  setInput("mm-part-name", part.name, false);
  ["mm-x","mm-y","mm-z"].forEach((id, i) => setInput(id, part.origin[i], false));
  ["mm-sx","mm-sy","mm-sz"].forEach((id, i) => setInput(id, part.size[i], false));
  ["mm-uvx","mm-uvy"].forEach((id, i) => setInput(id, part.uv[i], false));
}
function updateSelectedFromInputs() {
  const part = currentPart();
  if (!part) return;
  part.name = byId("mm-part-name").value.trim().replace(/[^a-z0-9_]/gi, "_").slice(0,48) || "cube";
  part.origin = ["mm-x","mm-y","mm-z"].map((id) => Number(byId(id).value) || 0);
  part.size = ["mm-sx","mm-sy","mm-sz"].map((id) => Math.max(0.1, Math.min(64, Number(byId(id).value) || 0.1)));
  part.uv = ["mm-uvx","mm-uvy"].map((id) => Math.max(0, Math.min(512, Math.floor(Number(byId(id).value) || 0))));
  renderParts();
  byId("mm-selected-name").textContent = part.name;
  drawScene();
  persist();
}
function drawScene() {
  if (!three || !rootGroup) return;
  while (rootGroup.children.length) {
    const child = rootGroup.children[0];
    rootGroup.remove(child);
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (Array.isArray(child.material)) child.material.forEach((material) => material.dispose());
      else child.material.dispose();
    }
  }
  parts.forEach((part) => {
    const geometry = new three.BoxGeometry(part.size[0], part.size[1], part.size[2]);
    const material = new three.MeshStandardMaterial({
      color:part.color,
      roughness:0.78,
      metalness:0.02,
      emissive:part.id === selectedId ? 0x244c2a : 0x000000
    });
    const mesh = new three.Mesh(geometry, material);
    mesh.position.set(
      (part.origin[0] + part.size[0] / 2) * 0.08,
      (part.origin[1] + part.size[1] / 2) * 0.08,
      (part.origin[2] + part.size[2] / 2) * 0.08
    );
    mesh.userData.partId = part.id;
    rootGroup.add(mesh);
    if (part.id === selectedId) {
      const edges = new three.LineSegments(
        new three.EdgesGeometry(geometry),
        new three.LineBasicMaterial({color:0xc7f49b})
      );
      edges.position.copy(mesh.position);
      rootGroup.add(edges);
    }
  });
}
async function init3D() {
  if (renderer) {
    resizeRenderer();
    return;
  }
  const viewport = byId("mm-viewport");
  try {
    const [THREE, Orbit] = await Promise.all([
      import("three"),
      import("https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js")
    ]);
    three = THREE;
    orbitControls = Orbit.OrbitControls;
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x101c23);
    camera = new THREE.PerspectiveCamera(42, 1, 0.01, 100);
    camera.position.set(2.7, 2.2, 3.3);
    renderer = new THREE.WebGLRenderer({antialias:true, alpha:false});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    viewport.innerHTML = "";
    viewport.append(renderer.domElement);
    controls = new orbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 0.35, 0);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x40515a, 2.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);
    const grid = new THREE.GridHelper(4, 32, 0x688078, 0x31434a);
    grid.position.y = -0.002;
    scene.add(grid);
    const axes = new THREE.AxesHelper(1.3);
    scene.add(axes);
    rootGroup = new THREE.Group();
    scene.add(rootGroup);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    renderer.domElement.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const meshes = rootGroup.children.filter((child) => child.isMesh);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length && hits[0].object.userData.partId) {
        selectedId = hits[0].object.userData.partId;
        renderParts();
        syncSelected();
        drawScene();
        persist();
      }
    });
    const animate = () => {
      if (!renderer) return;
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();
    resizeObserver = new ResizeObserver(resizeRenderer);
    resizeObserver.observe(viewport);
    resizeRenderer();
    drawScene();
    byId("mm-loading").classList.add("hidden");
  } catch (error) {
    viewport.innerHTML = '<div class="model-loading">3D preview could not load. Check your internet connection and reload this page.</div>';
    setStatus("3D preview unavailable: " + (error.message || "module load failed"));
  }
}
function resizeRenderer() {
  if (!renderer || !camera) return;
  const viewport = byId("mm-viewport");
  const width = Math.max(1, viewport.clientWidth);
  const height = Math.max(1, viewport.clientHeight);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
function geometryDocument() {
  const modelName = safeToken(byId("mm-name").value, "my_model");
  const namespace = safeToken(byId("mm-namespace").value, "creator");
  const entityName = safeToken(byId("mm-identifier").value, modelName);
  const textureWidth = Math.max(1, Math.min(512, Number(byId("mm-tex-width").value) || 64));
  const textureHeight = Math.max(1, Math.min(512, Number(byId("mm-tex-height").value) || 64));
  const usedBoneNames = new Set();
  const bones = parts.map((part) => {
    const baseBoneName = safeToken(part.name, "cube");
    let boneName = baseBoneName;
    let suffix = 2;
    while (usedBoneNames.has(boneName)) {
      boneName = baseBoneName + "_" + suffix;
      suffix++;
    }
    usedBoneNames.add(boneName);
    return {
    name:boneName,
    pivot:[0,0,0],
    cubes:[{
      origin:part.origin.map((value) => Number(value)),
      size:part.size.map((value) => Number(value)),
      uv:part.uv.map((value) => Number(value))
    }]
  };
  });
  return {
    format_version:"1.12.0",
    "minecraft:geometry":[{
      description:{
        identifier:"geometry." + modelName,
        texture_width:textureWidth,
        texture_height:textureHeight,
        visible_bounds_width:Math.max(2, ...parts.map((part) => part.size[0] / 16 + 1)),
        visible_bounds_height:Math.max(2, ...parts.map((part) => (part.size[1] + Math.max(0, part.origin[1])) / 16 + 1)),
        visible_bounds_offset:[0,0.5,0]
      },
      bones
    }]
  };
}
function makeUuid() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    return (c === "x" ? r : (r & 3 | 8)).toString(16);
  });
}
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function exportGeometry() {
  if (!parts.length) {
    byId("mm-export-status").textContent = "Add at least one cube before exporting.";
    return;
  }
  const name = safeToken(byId("mm-name").value, "my_model");
  const data = JSON.stringify(geometryDocument(), null, 2);
  downloadBlob(new Blob([data], {type:"application/json"}), name + ".geo.json");
  byId("mm-export-status").textContent = "Geometry JSON exported. Add it to your Resource Pack's models/entity folder.";
}
async function exportResourcePack() {
  if (!parts.length) {
    byId("mm-export-status").textContent = "Add at least one cube before exporting.";
    return;
  }
  if (!window.JSZip) {
    byId("mm-export-status").textContent = "The ZIP library did not load. Check your internet connection.";
    return;
  }
  const name = safeToken(byId("mm-name").value, "my_model");
  const namespace = safeToken(byId("mm-namespace").value, "creator");
  const entityName = safeToken(byId("mm-identifier").value, name);
  const entityId = namespace + ":" + entityName;
  const zip = new JSZip();
  const manifest = {
    format_version:2,
    header:{name:name + " Model Resources",description:"Model assets created with Bedrock Studio",uuid:makeUuid(),version:[1,0,0],min_engine_version:[1,20,0]},
    modules:[{type:"resources",uuid:makeUuid(),version:[1,0,0]}]
  };
  zip.file("manifest.json", JSON.stringify(manifest, null, 2));
  zip.file("models/entity/" + name + ".geo.json", JSON.stringify(geometryDocument(), null, 2));
  if (textureFile) {
    zip.file("textures/entity/" + name + ".png", textureFile);
    const clientEntity = {
      format_version:"1.10.0",
      "minecraft:client_entity":{
        description:{
          identifier:entityId,
          materials:{default:"entity_alphatest"},
          textures:{default:"textures/entity/" + name},
          geometry:{default:"geometry." + name},
          render_controllers:["controller.render.default"]
        }
      }
    };
    zip.file("entity/" + entityName + ".entity.json", JSON.stringify(clientEntity, null, 2));
  }
  zip.file("README.txt",
    "Bedrock Studio Model Maker export.\\n" +
    "Geometry: models/entity/" + name + ".geo.json\\n" +
    (textureFile ? "Texture: textures/entity/" + name + ".png\\nClient entity starter: entity/" + entityName + ".entity.json\\n" : "No texture was supplied. Add a texture and client entity definition before using the model in-game.\\n") +
    "Add a matching behavior-pack entity with identifier " + entityId + ".\\n" +
    "The generated client entity uses geometry." + name + ".\\n");
  const blob = await zip.generateAsync({type:"blob"});
  downloadBlob(blob, name + "_model_resources.mcpack");
  byId("mm-export-status").textContent = "Resource Pack starter exported. Add a matching Behavior Pack entity using " + entityId + ".";
}
function bindEditor() {
  byId("mm-add-cube").addEventListener("click", () => addPart());
  byId("mm-duplicate").addEventListener("click", () => {
    const part = currentPart();
    if (!part) return;
    addPart({...part, name:part.name + "_copy", origin:[part.origin[0]+1,part.origin[1]+1,part.origin[2]]});
  });
  byId("mm-delete").addEventListener("click", () => {
    if (!selectedId) return;
    parts = parts.filter((part) => part.id !== selectedId);
    selectedId = parts[0] ? parts[0].id : null;
    renderParts();
    syncSelected();
    drawScene();
    persist();
    setStatus(parts.length + " model part" + (parts.length === 1 ? "" : "s") + " in scene.");
  });
  ["mm-part-name","mm-x","mm-y","mm-z","mm-sx","mm-sy","mm-sz","mm-uvx","mm-uvy"].forEach((id) => {
    byId(id).addEventListener("change", updateSelectedFromInputs);
  });
  ["mm-name","mm-namespace","mm-identifier","mm-tex-width","mm-tex-height"].forEach((id) => {
    byId(id).addEventListener("change", persist);
  });
  byId("mm-texture").addEventListener("change", (event) => {
    textureFile = event.target.files && event.target.files[0] || null;
    byId("mm-texture-status").textContent = textureFile ? textureFile.name + " · " + Math.round(textureFile.size / 1024) + " KB · will be included in the Resource Pack export." : "No texture selected. Geometry can still be exported.";
  });
  byId("mm-reset-camera").addEventListener("click", () => {
    if (!camera || !controls) return;
    camera.position.set(2.7, 2.2, 3.3);
    controls.target.set(0, 0.35, 0);
    controls.update();
  });
  byId("mm-export-geo").addEventListener("click", exportGeometry);
  byId("mm-export-pack").addEventListener("click", exportResourcePack);
}
restore();
bindEditor();
renderParts();
syncSelected();
window.addEventListener("bedrock-page-model", init3D);
if (!document.getElementById("page-model").classList.contains("hidden")) init3D();
