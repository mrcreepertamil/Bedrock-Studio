(function(){
(function installMakerWorkspaceTabStyles(){if(document.getElementById('bs-workspace-tab-styles'))return;const style=document.createElement('style');style.id='bs-workspace-tab-styles';style.textContent=".bs-workspace-tabs{display:flex;align-items:stretch;min-height:45px;margin:0 0 22px;padding:7px 0 0;border-bottom:1px solid var(--line);overflow:hidden}\n.bs-workspace-tab-list{display:flex;gap:5px;align-items:stretch;max-width:100%;overflow-x:auto;scrollbar-width:thin}\n.bs-workspace-tab{display:flex;align-items:center;flex:0 0 auto;min-width:105px;max-width:190px;background:#13212a;border:1px solid var(--line);border-bottom:0;border-radius:8px 8px 0 0}\n.bs-workspace-tab.active{background:#20352d;border-color:#65845c;box-shadow:inset 0 2px var(--green)}\n.bs-workspace-tab-select{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;border:0;background:transparent;color:var(--muted);padding:8px 10px;font-size:12px;font-weight:700}\n.bs-workspace-tab.active .bs-workspace-tab-select{color:var(--green2)}\n.bs-workspace-tab-close{border:0;background:transparent;color:var(--muted);padding:5px 9px;min-width:29px}\n.bs-workspace-tab-close:hover{background:#30434a;color:var(--text)}\n@media(max-width:760px){.bs-workspace-tabs{margin-bottom:16px}.bs-workspace-tab{min-width:95px;max-width:145px}}";document.head.append(style);})();
const $=id=>document.getElementById(id);
const pages=["home","resource","pixel","entity","block","addon","model","feature","featurerule","json","inspector","about"];
const PREF_COOKIE="bedrock_studio_prefs";
function readPreferences(){try{const item=document.cookie.split("; ").find(x=>x.startsWith(PREF_COOKIE+"="));return item?JSON.parse(decodeURIComponent(item.slice(PREF_COOKIE.length+1))):{};}catch(e){return {};}}
function savePreferences(patch){const prefs={...readPreferences(),...patch};const secure=location.protocol==="https:"?"; Secure":"";document.cookie=PREF_COOKIE+"="+encodeURIComponent(JSON.stringify(prefs))+"; Max-Age=15552000; Path=/; SameSite=Lax"+secure;return prefs;}

const makerWorkspacePages=["resource","pixel","addon","entity","block","model","feature","featurerule","json"];
const makerWorkspaceLabels={resource:"Resource Pack",pixel:"Pixel Editor",addon:"Add-on",entity:"Entity",block:"Block",model:"Model",feature:"Feature",featurerule:"Feature Rules",json:"JSON Editor"};
let openMakerWorkspaces=[];
function renderMakerWorkspaceTabs(){
 let bar=$("bs-workspace-tabs");
 if(!bar){bar=document.createElement("div");bar.id="bs-workspace-tabs";bar.className="bs-workspace-tabs";const main=document.querySelector("main");if(main)main.insertBefore(bar,main.firstChild);}
 if(!bar)return;
 bar.innerHTML="";
 if(!openMakerWorkspaces.length){bar.classList.add("hidden");return;}
 bar.classList.remove("hidden");
 const list=document.createElement("div");list.className="bs-workspace-tab-list";
 openMakerWorkspaces.forEach(page=>{
  const active=!$("page-"+page).classList.contains("hidden");
  const tab=document.createElement("div");tab.className="bs-workspace-tab"+(active?" active":"");
  const select=document.createElement("button");select.type="button";select.className="bs-workspace-tab-select";select.textContent=makerWorkspaceLabels[page];select.setAttribute("aria-current",active?"page":"false");select.onclick=()=>showPage(page);
  const close=document.createElement("button");close.type="button";close.className="bs-workspace-tab-close";close.textContent="×";close.title="Close "+makerWorkspaceLabels[page];close.setAttribute("aria-label",close.title);close.onclick=e=>{e.stopPropagation();closeMakerWorkspace(page)};
  tab.append(select,close);list.append(tab);
 });
 bar.append(list);
}
function closeMakerWorkspace(page){
 const index=openMakerWorkspaces.indexOf(page);if(index<0)return;
 const wasActive=!$("page-"+page).classList.contains("hidden");openMakerWorkspaces.splice(index,1);
 if(wasActive){const next=openMakerWorkspaces[Math.min(index,openMakerWorkspaces.length-1)];showPage(next||"home");}
 else renderMakerWorkspaceTabs();
}
function setMenuOpen(open){const button=$("menu-toggle"),backdrop=$("menu-backdrop");document.body.classList.toggle("menu-open",open);if(button){button.setAttribute("aria-expanded",String(open));button.setAttribute("aria-label",open?"Close navigation menu":"Open navigation menu");}if(backdrop)backdrop.hidden=!open;}
function showPage(page){
 setMenuOpen(false);if(!pages.includes(page))page="home";
 if(makerWorkspacePages.includes(page)&&!openMakerWorkspaces.includes(page))openMakerWorkspaces.push(page);
 if(page!=="model"&&location.pathname.startsWith("/modelmaker/"))history.replaceState({},"","/");
 document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));
 $("page-"+page).classList.remove("hidden");
 document.querySelectorAll(".nav").forEach(n=>n.classList.toggle("active",n.dataset.page===page));
 savePreferences({lastPage:page});window.scrollTo(0,0);
 if(page==="resource")refreshManifest();
 if(page==="model")window.dispatchEvent(new Event("bedrock-page-model"));
 if(page==="addon"&&$("addon-editor").classList.contains("hidden")){$("addon-home").classList.remove("hidden");renderRecentProjects();}
 renderMakerWorkspaceTabs();
}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
$("menu-toggle").addEventListener("click",()=>setMenuOpen(!document.body.classList.contains("menu-open")));
$("menu-backdrop").addEventListener("click",()=>setMenuOpen(false));
document.addEventListener("keydown",e=>{if(e.key==="Escape")setMenuOpen(false)});

document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
function toast(msg){$("toast").textContent=msg;$("toast").classList.remove("hidden");setTimeout(()=>$("toast").classList.add("hidden"),2800)}
function uuid(){return"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)})}
function version(value){const a=String(value||"1.0.0").split(".").slice(0,3).map(x=>Math.max(0,parseInt(x,10)||0));while(a.length<3)a.push(0);return a}
function safeName(s){return String(s||"pack").replace(/[^a-z0-9_-]+/gi,"_").replace(/^_+|_+$/g,"").slice(0,50)||"pack"}
let rpFiles=[],iconFile=null;
const VANILLA_REPO="YozakuraStudios/MCBVanillaResourcePack";
const VANILLA_BRANCH="master";
let vanillaTextureFiles=[],vanillaLoaded=false,vanillaSelectedPath="",vanillaReplacements=new Map(),vanillaVisibleCount=60;
const uiControlAssets={toggleOff:null,toggleOn:null};let uiToggleOn=false;let uiToggleOffUrl="",uiToggleOnUrl="";
$("rp-files").addEventListener("change",e=>{Array.from(e.target.files||[]).forEach(f=>rpFiles.push(f));renderFiles();e.target.value="";});
function renderFiles(){const root=$("rp-file-list");root.innerHTML="";if(!rpFiles.length){root.innerHTML='<small class="hint">No assets added yet.</small>';return;}rpFiles.forEach((f,i)=>{const d=document.createElement("div");d.className="file";const s=document.createElement("span");s.textContent=f.name+" · "+Math.max(1,Math.round(f.size/1024))+" KB";const b=document.createElement("button");b.textContent="Remove";b.onclick=()=>{rpFiles.splice(i,1);renderFiles()};d.append(s,b);root.append(d);});}
window.addEventListener("bedrock-studio-pixel-export",e=>{const file=e.detail?.file;if(!(file instanceof File))return;rpFiles.push(file);renderFiles();toast("Texture added to your resource pack: "+file.name);showPage("resource");});
$("rp-icon").addEventListener("change",e=>{iconFile=e.target.files[0]||null;const p=$("rp-icon-preview");if(iconFile){const u=URL.createObjectURL(iconFile);p.innerHTML="";const img=document.createElement("img");img.src=u;p.append(img)}else p.textContent="🟩"});
function rpManifest(){return{format_version:2,header:{name:$("rp-name").value||"My Resource Pack",description:$("rp-desc").value||"Created with Bedrock Studio",uuid:uuid(),version:version($("rp-version").value),min_engine_version:version($("rp-min").value)},modules:[{type:"resources",uuid:uuid(),version:version($("rp-version").value)}]};}
let currentManifest=null;
function refreshManifest(){currentManifest=rpManifest();$("rp-manifest").textContent=JSON.stringify(currentManifest,null,2);}
$("rp-preview").onclick=refreshManifest;
async function fileBytes(file){return await file.arrayBuffer()}
async function makeZip(){if(!window.JSZip){toast("ZIP library could not load. Check your internet connection.");return null;}return new JSZip()}
$("rp-export").onclick=async()=>{const zip=await makeZip();if(!zip)return;const manifest=rpManifest();zip.file("manifest.json",JSON.stringify(manifest,null,2));if(iconFile)zip.file("pack_icon.png",await fileBytes(iconFile));const folder=$("rp-folder").value;for(const f of rpFiles)zip.file(folder+"/"+f.name,await fileBytes(f));for(const [path,file] of vanillaReplacements)zip.file(path,await fileBytes(file));
if(uiControlAssets.toggleOff)zip.file("textures/ui/bedrock_studio_toggle_off.png",await fileBytes(uiControlAssets.toggleOff));if(uiControlAssets.toggleOn)zip.file("textures/ui/bedrock_studio_toggle_on.png",await fileBytes(uiControlAssets.toggleOn));zip.file("README.txt","Resource pack created with Bedrock Studio.\\nAdd your textures and other assets to the appropriate folders.\\n");const blob=await zip.generateAsync({type:"blob"});downloadBlob(blob,safeName($("rp-name").value)+".mcpack");toast("Resource pack exported!");};
$("rp-reset").onclick=()=>{if(!confirm("Reset the resource pack form and remove selected files?"))return;$("rp-name").value="My First Resource Pack";$("rp-desc").value="Created with Bedrock Studio";$("rp-version").value="1.0.0";$("rp-min").value="1.20.0";$("rp-author").value="";rpFiles=[];iconFile=null;vanillaReplacements.clear();uiControlAssets.toggleOff=null;uiControlAssets.toggleOn=null;uiToggleOn=false;updateUiTogglePreview();if(uiToggleOffUrl)URL.revokeObjectURL(uiToggleOffUrl);if(uiToggleOnUrl)URL.revokeObjectURL(uiToggleOnUrl);uiToggleOffUrl=uiToggleOnUrl="";$("ui-toggle-off").value="";$("ui-toggle-on").value="";vanillaSelectedPath="";$("vanilla-editor").classList.add("hidden");$("vanilla-replace-file").value="";renderVanillaTextures();$("rp-icon").value="";$("rp-icon-preview").textContent="🟩";renderFiles();refreshManifest()};

function vanillaCategory(path){
 const p=path.toLowerCase();
 if(p.startsWith("textures/blocks/"))return "blocks";
 if(p.startsWith("textures/items/"))return "items";
 if(p.startsWith("textures/entity/"))return "entity";
 if(p.startsWith("textures/ui/")||p.startsWith("textures/gui/"))return "ui";
 if(p.startsWith("textures/environment/"))return "environment";
 if(p.includes("/particle")||p.includes("/particles/"))return "particle";
 return "other";
}
function openUiTextureEditor(){
 $("vanilla-category").value="ui";$("vanilla-search").value="";vanillaVisibleCount=60;
 if(!vanillaLoaded){loadVanillaTextures().then(()=>{if(vanillaLoaded){renderVanillaTextures();$("vanilla-panel-anchor")?.scrollIntoView({behavior:"smooth",block:"start"});}});return;}
 renderVanillaTextures();$("vanilla-editor").classList.add("hidden");$("vanilla-panel-anchor")?.scrollIntoView({behavior:"smooth",block:"start"});
}
$("ui-texture-open").addEventListener("click",openUiTextureEditor);
function vanillaRawUrl(path){return "https://raw.githubusercontent.com/"+VANILLA_REPO+"/"+VANILLA_BRANCH+"/"+path.split("/").map(encodeURIComponent).join("/");}
async function loadVanillaTextures(){
 const status=$("vanilla-status"),button=$("vanilla-load");
 button.disabled=true;status.textContent="Connecting to the master branch...";
 try{
  const rootResponse=await fetch("https://api.github.com/repos/"+VANILLA_REPO+"/contents?ref="+VANILLA_BRANCH,{headers:{Accept:"application/vnd.github+json"}});
  if(!rootResponse.ok)throw new Error(rootResponse.status===403?"GitHub API rate limit reached. Try again later.":"Could not read the repository root ("+rootResponse.status+").");
  const root=await rootResponse.json(),textureDir=root.find(x=>x.name==="textures"&&x.type==="dir");
  if(!textureDir)throw new Error("The repository does not contain a textures folder on master.");
  const treeResponse=await fetch("https://api.github.com/repos/"+VANILLA_REPO+"/git/trees/"+textureDir.sha+"?recursive=1",{headers:{Accept:"application/vnd.github+json"}});
  if(!treeResponse.ok)throw new Error("Could not load the texture file list ("+treeResponse.status+").");
  const tree=await treeResponse.json();
  if(tree.truncated)status.textContent="GitHub returned a partial file listing; showing the files it provided.";
  vanillaTextureFiles=(tree.tree||[]).filter(x=>x.type==="blob"&&/\.(png|jpe?g|webp)$/i.test(x.path)).map(x=>({path:"textures/"+x.path,name:x.path.split("/").pop(),category:vanillaCategory("textures/"+x.path)})).sort((a,b)=>a.path.localeCompare(b.path));
  if(!vanillaTextureFiles.length)throw new Error("No supported image textures were found.");
  vanillaLoaded=true;vanillaVisibleCount=60;renderVanillaTextures();
  status.textContent=vanillaTextureFiles.length+" vanilla textures loaded from "+VANILLA_REPO+" / "+VANILLA_BRANCH+".";
 }catch(error){status.textContent=error.message||"Could not load vanilla textures.";toast(status.textContent);}
 finally{button.disabled=false;}
}
function renderVanillaTextures(){
 const root=$("vanilla-list");if(!root)return;root.innerHTML="";
 if(!vanillaLoaded){root.innerHTML='<small class="hint">The vanilla texture list has not been loaded yet.</small>';$("vanilla-more").hidden=true;return;}
 const query=$("vanilla-search").value.trim().toLowerCase(),category=$("vanilla-category").value;
 const filtered=vanillaTextureFiles.filter(item=>(category==="all"||item.category===category)&&(!query||item.path.toLowerCase().includes(query)));
 const shown=filtered.slice(0,vanillaVisibleCount);
 if(!shown.length)root.innerHTML='<small class="hint">No matching textures. Try another search or category.</small>';
 shown.forEach(item=>{
  const card=document.createElement("button");card.type="button";card.className="vanilla-card"+(vanillaSelectedPath===item.path?" selected":"");
  const img=document.createElement("img");img.loading="lazy";img.alt=item.name;img.src=vanillaRawUrl(item.path);img.onerror=()=>{img.style.visibility="hidden";};
  const title=document.createElement("strong");title.textContent=item.name;
  const path=document.createElement("small");path.textContent=item.path;
  if(vanillaReplacements.has(item.path)){const badge=document.createElement("small");badge.textContent="✓ Replacement added";badge.style.color="var(--green2)";card.append(img,title,path,badge);}else card.append(img,title,path);
  card.append();card.onclick=()=>selectVanillaTexture(item.path);root.append(card);
 });
 $("vanilla-more").hidden=shown.length>=filtered.length;
 $("vanilla-more").textContent="Load more ("+(filtered.length-shown.length)+" remaining)";
}
function selectVanillaTexture(path){
 vanillaSelectedPath=path;const item=vanillaTextureFiles.find(x=>x.path===path);if(!item)return;
 $("vanilla-editor").classList.remove("hidden");$("vanilla-selected-name").textContent=item.name;
 $("vanilla-selected-path").textContent=path;
 $("vanilla-original-preview").src=vanillaRawUrl(path);
 const replacement=vanillaReplacements.get(path);
 $("vanilla-new-preview").src=replacement?URL.createObjectURL(replacement):"";
 $("vanilla-new-preview").style.visibility=replacement?"visible":"hidden";
 $("vanilla-replace-file").value="";
 renderVanillaTextures();
}
window.BedrockStudioVanillaTextures={load:loadVanillaTextures,list:()=>vanillaTextureFiles.slice(),rawUrl:vanillaRawUrl,getReplacement:path=>vanillaReplacements.get(path)||null,save:(path,file)=>{if(!vanillaTextureFiles.some(item=>item.path===path))throw new Error("Unknown vanilla texture path.");vanillaReplacements.set(path,file);selectVanillaTexture(path);renderVanillaTextures();},remove:path=>{vanillaReplacements.delete(path);renderVanillaTextures();}};
$("vanilla-load").addEventListener("click",loadVanillaTextures);
$("vanilla-search").addEventListener("input",()=>{vanillaVisibleCount=60;renderVanillaTextures()});
$("vanilla-category").addEventListener("change",()=>{vanillaVisibleCount=60;renderVanillaTextures()});
$("vanilla-more").addEventListener("click",()=>{vanillaVisibleCount+=60;renderVanillaTextures()});
$("vanilla-replace-file").addEventListener("change",e=>{
 const file=e.target.files&&e.target.files[0];if(!file||!vanillaSelectedPath)return;
 if(!/^image\/(png|jpeg|webp)$/.test(file.type)){toast("Choose a PNG, JPG, or WEBP image.");e.target.value="";return;}
 vanillaReplacements.set(vanillaSelectedPath,file);selectVanillaTexture(vanillaSelectedPath);toast("Replacement added for "+vanillaSelectedPath);
});
$("vanilla-remove").addEventListener("click",()=>{
 if(!vanillaSelectedPath)return;vanillaReplacements.delete(vanillaSelectedPath);selectVanillaTexture(vanillaSelectedPath);toast("Replacement removed.");
});

function updateUiTogglePreview(){
 const preview=$("ui-toggle-preview"),label=$("ui-toggle-label"),file=uiToggleOn?uiControlAssets.toggleOn:uiControlAssets.toggleOff,url=uiToggleOn?uiToggleOnUrl:uiToggleOffUrl;
 preview.setAttribute("aria-checked",String(uiToggleOn));label.textContent=uiToggleOn?"ON":"OFF";preview.classList.toggle("has-art",!!file);preview.style.backgroundImage=file&&url?"url("+JSON.stringify(url)+")":"";
 const status=[];if(uiControlAssets.toggleOff)status.push("OFF texture added");if(uiControlAssets.toggleOn)status.push("ON texture added");$("ui-toggle-status").textContent=status.length?status.join(" · ")+".":"Upload both states to preview your custom switch artwork.";
}
$("ui-toggle-off").addEventListener("change",e=>{uiControlAssets.toggleOff=e.target.files&&e.target.files[0]||null;if(uiToggleOffUrl)URL.revokeObjectURL(uiToggleOffUrl);uiToggleOffUrl=uiControlAssets.toggleOff?URL.createObjectURL(uiControlAssets.toggleOff):"";updateUiTogglePreview();});
$("ui-toggle-on").addEventListener("change",e=>{uiControlAssets.toggleOn=e.target.files&&e.target.files[0]||null;if(uiToggleOnUrl)URL.revokeObjectURL(uiToggleOnUrl);uiToggleOnUrl=uiControlAssets.toggleOn?URL.createObjectURL(uiControlAssets.toggleOn):"";updateUiTogglePreview();});
$("ui-toggle-preview").addEventListener("click",()=>{uiToggleOn=!uiToggleOn;updateUiTogglePreview();});

function buildEasyEntity(){
 const name=$("em-name").value.trim()||"My Creature",identifier=$("em-id").value.trim(),type=$("em-type").value;
 const health=Math.max(1,Math.min(2048,Number($("em-health").value)||20)),speed=Math.max(0,Math.min(10,Number($("em-speed").value)||0.25)),damage=Math.max(1,Math.min(100,Number($("em-damage").value)||3));
 if(!/^[a-z0-9_.-]+:[a-z0-9_./-]+$/i.test(identifier)){toast("Use an identifier like creator:my_creature");return null;}
 const family=type==="hostile"?"monster":"mob";
 const components={"minecraft:type_family":{family:[family,"mob"]},"minecraft:health":{value:health,max:health},"minecraft:movement":{value:speed},"minecraft:physics":{},"minecraft:pushable":{is_pushable:true,is_pushable_by_piston:true},"minecraft:collision_box":{width:0.6,height:1.8}};
 if(type==="hostile"){components["minecraft:attack"]={damage};components["minecraft:behavior.nearest_attackable_target"]={priority:2,must_see:true,entity_types:[{filters:{test:"is_family",subject:"other",value:"player"},max_dist:16}]};components["minecraft:behavior.melee_attack"]={priority:3,speed_multiplier:1.1,track_target:true};components["minecraft:behavior.random_stroll"]={priority:7,speed_multiplier:1};}
 else if(type==="neutral"){components["minecraft:attack"]={damage};components["minecraft:behavior.hurt_by_target"]={priority:1};components["minecraft:behavior.melee_attack"]={priority:2,speed_multiplier:1.1,track_target:true};components["minecraft:behavior.random_stroll"]={priority:6,speed_multiplier:1};}
 else{components["minecraft:behavior.panic"]={priority:1,speed_multiplier:1.25};components["minecraft:behavior.avoid_mob_type"]={priority:3,entity_types:[{filters:{test:"is_family",subject:"other",value:"monster"},max_dist:6,sprint_speed_multiplier:1.2,walk_speed_multiplier:1.1}]};components["minecraft:behavior.random_stroll"]={priority:6,speed_multiplier:1};}
 const entity={"format_version":"1.20.0","minecraft:entity":{description:{identifier,is_spawnable:true,is_summonable:true,is_experimental:false},components}};
 return {name,identifier,description:$("em-desc").value||"A custom creature",entity};
}
$("em-json").onclick=()=>{const d=buildEasyEntity();if(!d)return;const p=$("em-preview");p.textContent=JSON.stringify(d.entity,null,2);p.classList.remove("hidden");};
$("em-export").onclick=async()=>{const d=buildEasyEntity();if(!d)return;const zip=await makeZip();if(!zip)return;const manifest={format_version:2,header:{name:d.name+" Entity Pack",description:d.description,uuid:uuid(),version:[1,0,0],min_engine_version:[1,20,0]},modules:[{type:"data",uuid:uuid(),version:[1,0,0]}]};zip.file("manifest.json",JSON.stringify(manifest,null,2));zip.file("entities/"+safeName(d.identifier.split(":").pop())+".json",JSON.stringify(d.entity,null,2));zip.file("README.txt","Entity behavior starter generated by Bedrock Studio.\nImport this .mcpack into Minecraft Bedrock.\nSummon with: /summon "+d.identifier+"\nThis pack defines behavior only. Add a matching resource-pack client entity, geometry, texture and animations for a custom appearance.\n");const blob=await zip.generateAsync({type:"blob"});downloadBlob(blob,safeName(d.name)+"_entity.mcpack");toast("Your entity behavior pack is ready!");};
function buildBlockData(){const name=$("bm-name").value.trim()||"My Custom Block",identifier=$("bm-id").value.trim();if(!/^[a-z0-9_.-]+:[a-z0-9_./-]+$/i.test(identifier)){toast("Use an identifier like creator:my_custom_block");return null;}const hardness=Math.max(0,Math.min(100,Number($("bm-hardness").value)||0)),resistance=Math.max(0,Math.min(3600000,Number($("bm-resistance").value)||0)),light=Math.max(0,Math.min(15,Math.floor(Number($("bm-light").value)||0))),category=$("bm-category").value,color=$("bm-mapcolor").value.trim();if(!/^#[0-9a-f]{6}$/i.test(color)){toast("Enter a map color like #7A8B78");return null;}const textureKey=safeName(identifier.split(":").pop()),separate=$("bm-separate-faces").checked,faces=["up","down","north","south","east","west"],materialInstances={};if(separate){faces.forEach(face=>{materialInstances[face]={texture:textureKey+"_"+face,render_method:"opaque"};});}else{materialInstances["*"]={texture:textureKey,render_method:"opaque"};}const block={"format_version":"1.20.0","minecraft:block":{description:{identifier,menu_category:{category}},components:{"minecraft:destructible_by_mining":{seconds_to_destroy:hardness},"minecraft:destructible_by_explosion":{explosion_resistance:resistance},"minecraft:map_color":color,"minecraft:light_emission":light,"minecraft:material_instances":materialInstances}}};return{name,identifier,textureKey,block,separate,faces};}
function makeDefaultBlockTexture(){const canvas=document.createElement("canvas");canvas.width=16;canvas.height=16;const ctx=canvas.getContext("2d");ctx.fillStyle="#71866d";ctx.fillRect(0,0,16,16);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const n=(x*13+y*7)%5;ctx.fillStyle=["#80977a","#687d65","#91a789","#5e735b","#778c70"][n];ctx.fillRect(x,y,1,1);}return new Promise(resolve=>canvas.toBlob(resolve,"image/png"));}
$("bm-separate-faces").addEventListener("change",()=>{$("bm-face-textures").classList.toggle("hidden",!$("bm-separate-faces").checked);});
$("bm-mapcolor-picker").addEventListener("input",()=>{$("bm-mapcolor").value=$("bm-mapcolor-picker").value.toUpperCase();});
$("bm-mapcolor").addEventListener("input",()=>{const value=$("bm-mapcolor").value.trim();if(/^#[0-9a-f]{6}$/i.test(value))$("bm-mapcolor-picker").value=value;});
$("bm-preview-btn").onclick=()=>{const d=buildBlockData();if(!d)return;const p=$("bm-preview");p.textContent=JSON.stringify(d.block,null,2);p.classList.remove("hidden");};
$("bm-export").onclick=async()=>{const d=buildBlockData();if(!d)return;const zip=await makeZip();if(!zip)return;const bpId=uuid(),rpId=uuid(),bpModule=uuid(),rpModule=uuid();const bp={format_version:2,header:{name:d.name+" BP",description:"Behavior pack for "+d.name,uuid:bpId,version:[1,0,0],min_engine_version:[1,20,0]},modules:[{type:"data",uuid:bpModule,version:[1,0,0]}],dependencies:[{uuid:rpId,version:[1,0,0]}]};const rp={format_version:2,header:{name:d.name+" RP",description:"Resources for "+d.name,uuid:rpId,version:[1,0,0],min_engine_version:[1,20,0]},modules:[{type:"resources",uuid:rpModule,version:[1,0,0]}]};zip.file("Behavior_Pack/manifest.json",JSON.stringify(bp,null,2));zip.file("Resource_Pack/manifest.json",JSON.stringify(rp,null,2));zip.file("Behavior_Pack/blocks/"+d.textureKey+".json",JSON.stringify(d.block,null,2));const textureData={};const mainFile=$("bm-texture").files[0];if(mainFile&&![ "image/png","image/jpeg"].includes(mainFile.type)){toast("Please choose a PNG or JPG texture.");return;}let mainBlob;if(mainFile){const bitmap=await createImageBitmap(mainFile);const canvas=document.createElement("canvas");canvas.width=bitmap.width;canvas.height=bitmap.height;canvas.getContext("2d").drawImage(bitmap,0,0);mainBlob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));}else{mainBlob=await makeDefaultBlockTexture();}const addTexture=async(key,file,fallback)=>{let blob=fallback;if(file){if(!["image/png","image/jpeg"].includes(file.type)){throw new Error("Please choose PNG or JPG images for block textures.");}const bitmap=await createImageBitmap(file);const canvas=document.createElement("canvas");canvas.width=bitmap.width;canvas.height=bitmap.height;canvas.getContext("2d").drawImage(bitmap,0,0);blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));}zip.file("Resource_Pack/textures/blocks/"+key+".png",await blob.arrayBuffer());textureData[key]={textures:"textures/blocks/"+key};};try{if(d.separate){for(const face of d.faces){const input=$("bm-face-"+face),file=input.files[0];await addTexture(d.textureKey+"_"+face,file,mainBlob);}}else{await addTexture(d.textureKey,mainFile,mainBlob);}}catch(err){toast(err.message||"Could not process a texture.");return;}zip.file("Resource_Pack/textures/terrain_texture.json",JSON.stringify({resource_pack_name:"vanilla",texture_name:"atlas.terrain",padding:8,num_mip_levels:4,texture_data:textureData},null,2));zip.file("README.txt","Block add-on generated by Bedrock Studio.\nImport this .mcaddon into Minecraft Bedrock.\nBlock identifier: "+d.identifier+"\n"+(d.separate?"Uses separate textures for top, bottom, north, south, east and west faces.":"Uses one texture on every face.")+"\nThis is a basic cube block starter. Test it in your target Bedrock version.\n");const blob=await zip.generateAsync({type:"blob"});downloadBlob(blob,safeName(d.name)+".mcaddon");toast("Your block add-on is ready!");};

function validNamespacedId(value){return /^[a-z0-9_.-]+:[a-z0-9_./-]+$/i.test(value);}
function buildFeatureData(){
 const type=$("fm-type").value,identifier=$("fm-id").value.trim(),block=$("fm-block").value.trim();
 if(!validNamespacedId(identifier)){toast("Use a feature identifier like creator:custom_feature");return null;}
 if(!validNamespacedId(block)){toast("Use a block identifier like minecraft:stone");return null;}
 let feature;
 if(type==="ore"){
  const count=Math.max(1,Math.min(256,Math.floor(Number($("fm-count").value)||1)));
  const chance=Math.max(0,Math.min(1,Number($("fm-discard").value)||0));
  const replace=$("fm-replace").value.split(",").map(x=>x.trim()).filter(Boolean);
  if(replace.some(x=>!validNamespacedId(x))){toast("Check the replaceable block identifiers.");return null;}
  const rule={places_block:block};if(replace.length)rule.may_replace=replace;
  feature={"format_version":"1.20.30","minecraft:ore_feature":{description:{identifier},count,discard_chance_on_air_exposure:chance,replace_rules:[rule]}};
 }else{
  feature={"format_version":"1.20.30","minecraft:single_block_feature":{description:{identifier},places_block:[{block,weight:1}],randomize_rotation:$("fm-rotate").checked,enforce_survivability_rules:$("fm-survival").checked,enforce_placement_rules:$("fm-placement").checked}};
 }
 return {identifier,feature};
}
function buildFeatureRuleData(){
 const identifier=$("frm-id").value.trim(),places=$("frm-feature").value.trim(),tag=$("frm-biome").value.trim();
 if(!validNamespacedId(identifier)){toast("Use a rule identifier like creator:custom_rule");return null;}
 if(!validNamespacedId(places)){toast("Use a feature identifier like creator:custom_feature");return null;}
 if(!tag||tag.length>64){toast("Enter a valid biome tag.");return null;}
 const integer=(id,min,max,fallback)=>Math.max(min,Math.min(max,Math.floor(Number($(id).value)||fallback)));
 const rule={"format_version":"1.13.0","minecraft:feature_rules":{description:{identifier,places_feature:places},conditions:{placement_pass:$("frm-pass").value,"minecraft:biome_filter":[{test:"has_biome_tag",operator:"==",value:tag}]},distribution:{iterations:integer("frm-iterations",1,256,1),x:integer("frm-x",-16,16,0),y:integer("frm-y",-64,320,0),z:integer("frm-z",-16,16,0)}}};
 return {identifier,rule};
}
function downloadJsonFile(data,filename){downloadBlob(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),filename+".json");}
$("fm-type").addEventListener("change",()=>{$("fm-ore-fields").classList.toggle("hidden",$("fm-type").value!=="ore");$("fm-single-fields").classList.toggle("hidden",$("fm-type").value!=="single");});
$("fm-preview-btn").onclick=()=>{const d=buildFeatureData();if(d)$("fm-preview").textContent=JSON.stringify(d.feature,null,2);};
$("fm-download").onclick=()=>{const d=buildFeatureData();if(d)downloadJsonFile(d.feature,safeName(d.identifier.split(":").pop()));};
$("frm-preview-btn").onclick=()=>{const d=buildFeatureRuleData();if(d)$("frm-preview").textContent=JSON.stringify(d.rule,null,2);};
$("frm-download").onclick=()=>{const d=buildFeatureRuleData();if(d)downloadJsonFile(d.rule,safeName(d.identifier.split(":").pop()));};
async function downloadBlob(blob,name,subfolder){
 const storage=window.BedrockStorage;
 if(storage){
  try{
   await storage.ready;
   if(storage.hasFolder()){
    const saved=await storage.save(blob,name,subfolder||"");
    if(saved){toast("Saved "+name+(subfolder?" in "+subfolder:"")+" inside your selected folder.");return true;}
    const reason=storage.lastError?": "+storage.lastError:"";
    browserDownload(blob,name);
    toast("Could not save to the selected folder"+reason+". Downloaded the file instead.");
    return false;
   }
   if(storage.hasStoredFolder())toast("Your save folder needs permission. Press Reconnect save folder, allow access, then export again.");
   else toast("No save folder selected. Downloaded "+name+" using your browser.");
  }catch(error){toast("Folder save failed: "+(error.message||"unknown error")+". Downloaded the file instead.");}
 }
 browserDownload(blob,name);return false;
}
function browserDownload(blob,name){const u=URL.createObjectURL(blob);const a=document.createElement("a");a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}

let addonProjects=loadAddonProjects(),activeProjectId=null,activeFileId=null;
let visualScriptNodes=[];
function loadAddonProjects(){try{return JSON.parse(localStorage.getItem("bedrock-studio-addon-projects")||"[]")}catch(e){return[]}}
async function persistProjectToFolder(p){
 const storage=window.BedrockStorage;if(!storage)return false;await storage.ready;
 if(!storage.hasStoredFolder())return false;
 if(!await storage.ensurePermission())throw new Error("Reconnect the save folder and allow access.");
 const folder=safeName(p.name)+"_"+String(p.id).slice(-6);
 const metadata={id:p.id,name:p.name,description:p.description,namespace:p.namespace,created:p.created,updated:p.updated,files:(p.files||[]).map(f=>({id:f.id,type:f.type,pack:f.pack,path:f.path}))};
 if(!await storage.save(new Blob([JSON.stringify(metadata,null,2)],{type:"application/json"}),"project.json",folder))throw new Error(storage.lastError||"Could not save project metadata.");
 for(const f of p.files||[]){
  if(!await storage.save(new Blob([f.content],{type:f.path.toLowerCase().endsWith(".js")?"text/javascript":"application/json"}),f.pack+"/"+f.path,folder))throw new Error(storage.lastError||"Could not save "+f.path);
 }
 return true;
}
function saveAddonProjects(){localStorage.setItem("bedrock-studio-addon-projects",JSON.stringify(addonProjects))}
function makeProjectId(){return "project_"+Date.now()+"_"+Math.random().toString(36).slice(2,8)}
function renderRecentProjects(){const root=$("recent-projects");root.innerHTML="";if(!addonProjects.length){root.innerHTML='<p class="hint">No projects yet. Create your first add-on above.</p>';return;}const lastId=readPreferences().lastProjectId;addonProjects.slice().sort((a,b)=>(b.updated||0)-(a.updated||0)).forEach(p=>{const isLast=p.id===lastId;const row=document.createElement("div");row.className="project-row"+(isLast?" last-opened":"");const meta=document.createElement("div");meta.className="project-meta";const title=document.createElement("strong");title.textContent=p.name;const detail=document.createElement("small");detail.textContent=(p.files||[]).length+" JSON file(s) · Edited "+new Date(p.updated||Date.now()).toLocaleDateString();meta.append(title,detail);if(isLast){const tag=document.createElement("span");tag.className="last-label";tag.textContent="LAST OPENED";meta.append(tag);}const open=document.createElement("button");open.className="btn primary small";open.textContent=isLast?"Continue":"Open";open.onclick=()=>openProject(p.id);const del=document.createElement("button");del.className="btn small";del.textContent="Delete";del.onclick=async()=>{if(!confirm("Delete "+p.name+" from this browser and its selected-folder copy?"))return;const storage=window.BedrockStorage;if(storage){await storage.ready;if(storage.hasStoredFolder()){if(!await storage.ensurePermission()){toast("Reconnect the save folder before deleting its project folder.");return;}const folder=safeName(p.name)+"_"+String(p.id).slice(-6);if(!await storage.removeFolder(folder)){toast("Could not remove project folder: "+(storage.lastError||"unknown error"));return;}}}addonProjects=addonProjects.filter(x=>x.id!==p.id);if(readPreferences().lastProjectId===p.id)savePreferences({lastProjectId:""});saveAddonProjects();renderRecentProjects();toast("Project and its saved folder copy deleted.");};row.append(meta,open,del);root.append(row);});}
async function createProject(){const name=$("project-new-name").value.trim()||"My Add-on";const p={id:makeProjectId(),name,description:$("project-new-desc").value.trim()||"Created with Bedrock Studio",namespace:"creator",files:[],created:Date.now(),updated:Date.now()};addonProjects.unshift(p);saveAddonProjects();openProject(p.id);try{if(await persistProjectToFolder(p))toast("Project folder created and project.json saved.");}catch(e){toast("Project saved in browser, but folder sync failed: "+e.message);}}
function openProject(id){const p=addonProjects.find(x=>x.id===id);if(!p)return;activeProjectId=id;activeFileId=null;savePreferences({lastProjectId:id,lastPage:"addon"});$("addon-home").classList.add("hidden");$("addon-editor").classList.remove("hidden");$("project-name").value=p.name;$("project-title").textContent=p.name;$("project-desc").value=p.description||"";$("project-namespace").value=p.namespace||"creator";renderProjectFiles();$("project-json-content").value="";$("project-file-path").value="";$("project-file-status").textContent="Select a JSON file to edit.";}
function currentProject(){return addonProjects.find(x=>x.id===activeProjectId)}
async function updateProjectMeta(){const p=currentProject();if(!p)return;const oldFolder=safeName(p.name)+"_"+String(p.id).slice(-6);p.name=$("project-name").value.trim()||"My Add-on";p.description=$("project-desc").value.trim();p.namespace=$("project-namespace").value.trim().replace(/[^a-z0-9_]/gi,"").toLowerCase()||"creator";p.updated=Date.now();$("project-title").textContent=p.name;saveAddonProjects();renderRecentProjects();try{const storage=window.BedrockStorage;if(storage){await storage.ready;if(storage.hasStoredFolder()){if(await persistProjectToFolder(p)){if(oldFolder!==safeName(p.name)+"_"+String(p.id).slice(-6))await storage.removeFolder(oldFolder);}}}}catch(e){toast("Project settings saved in browser, but folder sync failed: "+e.message);}}
function starterJson(type,identifier){const ns=$("project-namespace").value.trim().replace(/[^a-z0-9_]/gi,"").toLowerCase()||"creator";const id=ns+":"+identifier;const templates={
entity:{pack:"Behavior_Pack",path:"entities/"+identifier+".json",data:{"format_version":"1.20.0","minecraft:entity":{description:{identifier:id,is_spawnable:true,is_summonable:true,is_experimental:false},components:{"minecraft:health":{value:20,max:20},"minecraft:movement":{value:0.25},"minecraft:physics":{},"minecraft:pushable":{is_pushable:true,is_pushable_by_piston:true}}}}},
block:{pack:"Behavior_Pack",path:"blocks/"+identifier+".json",data:{"format_version":"1.20.0","minecraft:block":{description:{identifier:id,menu_category:{category:"construction"}},components:{"minecraft:destructible_by_mining":{seconds_to_destroy:1.5},"minecraft:destructible_by_explosion":{explosion_resistance:3},"minecraft:material_instances":{"*":{texture:identifier,render_method:"opaque"}}}}}},
feature:{pack:"Behavior_Pack",path:"features/"+identifier+".json",data:{"format_version":"1.20.30","minecraft:single_block_feature":{description:{identifier:id},places_block:[{block:"minecraft:stone",weight:1}],randomize_rotation:true,enforce_survivability_rules:true,enforce_placement_rules:true}}},
feature_rule:{pack:"Behavior_Pack",path:"feature_rules/"+identifier+".json",data:{"format_version":"1.13.0","minecraft:feature_rules":{description:{identifier:id,places_feature:ns+":"+identifier.replace(/_rule$/,"")},conditions:{placement_pass:"underground_pass","minecraft:biome_filter":[{test:"has_biome_tag",operator:"==",value:"overworld"}]},distribution:{iterations:1,x:0,y:0,z:0}}}},
custom:{pack:"Behavior_Pack",path:"custom/"+identifier+".json",data:{format_version:"1.0.0",description:"Edit this JSON for your add-on."}}
};return templates[type]||templates.custom}
function addOrMergeProjectJson(p,type,pack,path,data,merge){
 const existing=p.files.find(f=>f.pack===pack&&f.path===path);
 if(existing){
  try{
   const current=JSON.parse(existing.content);
   const combined=merge?merge(current,data):{...current,...data};
   existing.content=JSON.stringify(combined,null,2);
   existing.type=type;
   return {file:existing,merged:true,conflict:false};
  }catch(e){}
 }
 let finalPath=path,n=2;
 while(p.files.some(f=>f.pack===pack&&f.path===finalPath)){
  finalPath=path.replace(/\.json$/,"_"+n+".json");n++;
 }
 const file={id:makeProjectId(),type,pack,path:finalPath,content:JSON.stringify(data,null,2)};
 p.files.push(file);
 return {file,merged:false,conflict:finalPath!==path};
}
async function addProjectFile(){
 const p=currentProject();if(!p)return;
 const type=$("project-file-type").value;
 let name=$("project-file-name").value.trim().replace(/\.json$/i,"").replace(/[^a-z0-9_-]/gi,"_").toLowerCase()||"new_file";
 const base=starterJson(type,name);
 let path=base.path,n=2;
 while(p.files.some(f=>f.pack===base.pack&&f.path===path)){path=base.path.replace(/\.json$/,"_"+n+".json");n++;}
 const file={id:makeProjectId(),type,pack:base.pack,path,content:JSON.stringify(base.data,null,2)};
 p.files.push(file);
 const resourceNotes=[];
 if(type==="entity"){
  const entityId=base.data["minecraft:entity"].description.identifier;
  const resourceName=path.split("/").pop().replace(/\.json$/,"");
  const clientEntity={"format_version":"1.10.0","minecraft:client_entity":{description:{identifier:entityId,materials:{default:"entity_alphatest"},textures:{default:"textures/entity/"+resourceName},geometry:{default:"geometry.humanoid"},render_controllers:["controller.render.default"]}}};
  const result=addOrMergeProjectJson(p,"client_entity","Resource_Pack","entity/"+resourceName+".entity.json",clientEntity);
  resourceNotes.push(result.file.path);
  resourceNotes.push("Add your mob texture at Resource_Pack/textures/entity/"+resourceName+".png; the starter uses Minecraft's humanoid geometry.");
 }else if(type==="block"){
  const blockId=base.data["minecraft:block"].description.identifier;
  const textureKey=blockId.split(":").pop();
  const blockAtlas={"format_version":"1.1.0"};
  blockAtlas[textureKey]={textures:textureKey};
  const terrainAtlas={resource_pack_name:"vanilla",texture_name:"atlas.terrain",texture_data:{}};
  terrainAtlas.texture_data[textureKey]={textures:"textures/blocks/"+textureKey};
  const blockResult=addOrMergeProjectJson(p,"block_atlas","Resource_Pack","blocks.json",blockAtlas,(current,added)=>({...current,...added}));
  const terrainResult=addOrMergeProjectJson(p,"terrain_texture","Resource_Pack","textures/terrain_texture.json",terrainAtlas,(current,added)=>({...current,resource_pack_name:current.resource_pack_name||added.resource_pack_name,texture_name:current.texture_name||added.texture_name,texture_data:{...(current.texture_data||{}),...added.texture_data}}));
  resourceNotes.push(blockResult.file.path,terrainResult.file.path);
  resourceNotes.push("Add your block texture at Resource_Pack/textures/blocks/"+textureKey+".png.");
 }
 p.updated=Date.now();saveAddonProjects();renderProjectFiles();selectProjectFile(file.id);$("project-file-name").value=name+"_2";
 const summary="Added "+file.pack+"/"+file.path+(resourceNotes.length?" and generated Resource Pack setup: "+resourceNotes.join(" · "):"")+".";
 $("project-file-status").textContent=summary;
 try{if(await persistProjectToFolder(p))$("project-file-status").textContent=summary+" Synced to your selected folder.";}
 catch(e){$("project-file-status").textContent=summary+" Added in browser, but folder sync failed: "+e.message;}
}
function renderProjectFiles(){const p=currentProject(),root=$("project-files");if(!p)return;root.innerHTML="";$("project-file-count").textContent=p.files.length+" FILE"+(p.files.length===1?"":"S");if(!p.files.length){root.innerHTML='<p class="hint">No JSON files yet. Add one above.</p>';return;}p.files.forEach(f=>{const b=document.createElement("button");b.className="project-file-button"+(f.id===activeFileId?" active":"");b.innerHTML="";const strong=document.createElement("strong");strong.textContent=f.path.split("/").pop();const small=document.createElement("small");small.textContent=(f.pack==="Behavior_Pack"?"Behavior Pack":"Resource Pack")+" · "+f.path;b.append(strong,small);b.onclick=()=>selectProjectFile(f.id);root.append(b);});}
function selectProjectFile(id){const p=currentProject(),f=p&&p.files.find(x=>x.id===id);if(!f)return;activeFileId=id;$("project-file-path").value=f.path;$("project-file-pack").value=f.pack;$("project-json-content").value=f.content;const isJs=f.path.toLowerCase().endsWith(".js");$("project-content-label").textContent=isJs?"JavaScript content":"JSON content";$("project-validate-file").textContent=isJs?"Check script":"Validate JSON";renderProjectFiles();$("project-file-status").textContent="Editing "+f.path;}
async function saveProjectFile(){
 const p=currentProject(),f=p&&p.files.find(x=>x.id===activeFileId);
 if(!f){$("project-file-status").textContent="Select a file first.";return false;}
 const path=$("project-file-path").value.trim(),isJs=path.toLowerCase().endsWith(".js"),isJson=path.toLowerCase().endsWith(".json");
 if(!path||(!isJs&&!isJson)||path.includes("\\")||path.startsWith("/")||path.split("/").some(x=>!x||x==="."||x==="..")){$("project-file-status").textContent="Use a safe relative path ending in .json or .js.";return false;}
 if(f.type==="script"&&!isJs){$("project-file-status").textContent="JavaScript script files must keep the .js extension.";return false;}
 const pack=isJs?"Behavior_Pack":$("project-file-pack").value;
 if(p.files.some(x=>x.id!==f.id&&x.pack===pack&&x.path===path)){$("project-file-status").textContent="Another file already uses that path in this pack.";return false;}
 let content=$("project-json-content").value;
 if(isJson){try{content=JSON.stringify(JSON.parse(content),null,2)}catch(e){$("project-file-status").textContent="Invalid JSON: "+e.message;return false;}}
 const oldPath=f.pack+"/"+f.path;f.path=path;f.pack=pack;f.content=content;p.updated=Date.now();saveAddonProjects();renderProjectFiles();
 try{const storage=window.BedrockStorage;if(storage){await storage.ready;if(storage.hasStoredFolder()){if(!await storage.ensurePermission())throw new Error("Reconnect the save folder and allow access.");const folder=safeName(p.name)+"_"+String(p.id).slice(-6);if(oldPath!==f.pack+"/"+f.path)await storage.remove(oldPath,folder);if(!await persistProjectToFolder(p))throw new Error(storage.lastError||"Folder sync failed.");$("project-file-status").textContent="Saved "+f.pack+"/"+f.path+" and synced all project files to your folder.";return true;}}$("project-file-status").textContent="Saved "+path+" in this browser. Choose a save folder to sync it to your device.";}catch(e){$("project-file-status").textContent="Saved in browser, but folder sync failed: "+e.message;}return true;
}
async function deleteProjectFile(){const p=currentProject();if(!p||!activeFileId)return;if(!confirm("Delete this JSON file from the project and selected folder?"))return;const f=p.files.find(x=>x.id===activeFileId);const oldPath=f&&f.pack+"/"+f.path;p.files=p.files.filter(x=>x.id!==activeFileId);activeFileId=null;p.updated=Date.now();saveAddonProjects();renderProjectFiles();$("project-json-content").value="";$("project-file-path").value="";try{const storage=window.BedrockStorage;if(storage&&oldPath){await storage.ready;if(storage.hasStoredFolder()){if(!await storage.ensurePermission())throw new Error("Reconnect the save folder and allow access.");const folder=safeName(p.name)+"_"+String(p.id).slice(-6);await storage.remove(oldPath,folder);await persistProjectToFolder(p);}}$("project-file-status").textContent="File deleted from the project and synced folder."; }catch(e){$("project-file-status").textContent="Deleted in browser, but folder cleanup failed: "+e.message;}}
async function exportProject(){
 const p=currentProject();if(!p)return;
 if(activeFileId&&!await saveProjectFile())return;
 const storage=window.BedrockStorage;let folderAccess=false;
 if(storage){
  await storage.ready;
  if(storage.hasStoredFolder()){
   folderAccess=await storage.ensurePermission();
   if(!folderAccess){toast("Folder access is needed. Press Reconnect save folder, allow access, then export again.");return;}
  }
 }
 const zip=await makeZip();if(!zip)return;
 const bpId=uuid(),rpId=uuid(),bpModule=uuid(),rpModule=uuid(),ver=[1,0,0];
 const scriptFiles=p.files.filter(f=>f.pack==="Behavior_Pack"&&f.path.toLowerCase().endsWith(".js"));
 const bpModules=[{type:"data",uuid:bpModule,version:ver}],bpDependencies=[{uuid:rpId,version:ver}];
 if(scriptFiles.length){bpModules.push({type:"script",language:"javascript",uuid:uuid(),version:ver,entry:scriptFiles[0].path});bpDependencies.push({module_name:"@minecraft/server",version:"2.0.0"});}
 const bp={format_version:2,header:{name:p.name+" BP",description:p.description,uuid:bpId,version:ver,min_engine_version:scriptFiles.length?[1,21,0]:[1,20,0]},modules:bpModules,dependencies:bpDependencies};
 const rp={format_version:2,header:{name:p.name+" RP",description:"Resources for "+p.name,uuid:rpId,version:ver,min_engine_version:[1,20,0]},modules:[{type:"resources",uuid:rpModule,version:ver}]};
 zip.file("Behavior_Pack/manifest.json",JSON.stringify(bp,null,2));zip.file("Resource_Pack/manifest.json",JSON.stringify(rp,null,2));
 for(const f of p.files){if(f.path.toLowerCase().endsWith(".js")){zip.file(f.pack+"/"+f.path,f.content);continue;}try{const parsed=JSON.parse(f.content);zip.file(f.pack+"/"+f.path,JSON.stringify(parsed,null,2));}catch(e){toast("Fix invalid JSON in "+f.path+" before exporting.");return;}}
 zip.file("README.txt","Add-on project exported from Bedrock Studio.\\nBehavior and resource pack JSON files are organized in their selected folders.\\nTest this add-on in your target Minecraft Bedrock version.\\n");
 const blob=await zip.generateAsync({type:"blob"}),projectFolder=safeName(p.name)+"_"+String(p.id).slice(-6),packageName=safeName(p.name)+".mcaddon";
 if(folderAccess){
  for(const entry of Object.values(zip.files)){
   if(entry.dir)continue;
   const fileBlob=await entry.async("blob");
   if(!await storage.save(fileBlob,entry.name,projectFolder)){toast("Could not save project files: "+(storage.lastError||"folder access failed")+". Reconnect the save folder and try again.");return;}
  }
  if(!await storage.save(blob,packageName,projectFolder)){toast("Project files were saved, but the .mcaddon package could not be saved: "+(storage.lastError||"folder access failed"));return;}
  toast("Saved the complete add-on folder and .mcaddon package in "+projectFolder+".");
 }else{
  await downloadBlob(blob,packageName);
  toast("Add-on package exported. Choose a save folder to also save the unpacked project files.");
 }
}
function renderVisualScriptNodes(){const root=$("vs-nodes");root.innerHTML="";const eventNode=document.createElement("div");eventNode.className="vs-node vs-event-node";const eventLabel=document.createElement("strong");eventLabel.textContent=$("vs-event").value==="playerSpawn"?"EVENT · Player joins":"EVENT · Player breaks a block";eventNode.append(eventLabel);root.append(eventNode);if(!visualScriptNodes.length){const empty=document.createElement("p");empty.className="hint vs-empty";empty.textContent="Add action blocks to build your script →";root.append(empty);return;}visualScriptNodes.forEach((node,index)=>{const connector=document.createElement("span");connector.className="vs-connector";connector.textContent="→";const row=document.createElement("div");row.className="vs-node";const label=document.createElement("strong");label.textContent="ACTION "+(index+1)+" · "+(node==="message"?"Send message to player":"Give player Speed effect");const remove=document.createElement("button");remove.type="button";remove.textContent="Remove";remove.setAttribute("aria-label","Remove action "+(index+1));remove.onclick=()=>{visualScriptNodes.splice(index,1);renderVisualScriptNodes();};row.append(label,remove);root.append(connector,row);});}
function buildVisualScriptCode(){const eventName=$("vs-event").value;const actions=visualScriptNodes.map(node=>node==="message"?'  player.sendMessage("Hello! This message was made with Visual Scripting.");':'  player.addEffect("speed", 10 * 20, { amplifier: 0 });').join("\n");return 'import { world } from "@minecraft/server";\n\n// Generated by Bedrock Studio Visual Scripting\nworld.afterEvents.'+eventName+'.subscribe((event) => {\n  const player = event.player;\n'+(actions?actions+"\n":"")+'});\n';}
function addJavaScriptFile(path,content){const p=currentProject();if(!p)return;let finalPath=path,n=2;while(p.files.some(f=>f.pack==="Behavior_Pack"&&f.path===finalPath)){const dot=path.lastIndexOf(".");finalPath=path.slice(0,dot)+"_"+n+path.slice(dot);n++;}const file={id:makeProjectId(),type:"script",pack:"Behavior_Pack",path:finalPath,content};p.files.push(file);p.updated=Date.now();saveAddonProjects();renderProjectFiles();selectProjectFile(file.id);$("project-file-status").textContent="Created "+finalPath+". Save your changes before exporting.";return file;}
function createJavaScriptFile(){addJavaScriptFile("scripts/main.js",'import { world } from "@minecraft/server";\n\nworld.afterEvents.playerSpawn.subscribe((event) => {\n  event.player.sendMessage("Welcome to the world!");\n});\n');}
function generateVisualScript(){if(!visualScriptNodes.length){$("vs-status").textContent="Add at least one action block first.";return;}const file=addJavaScriptFile("scripts/visual_script.js",buildVisualScriptCode());$("vs-status").textContent=file?"Generated "+file.path+". Select it in Project files to edit the JavaScript.":"Open an add-on project first.";}
$("vs-event").onchange=renderVisualScriptNodes;
$("vs-add-action").onclick=()=>{visualScriptNodes.push($("vs-action").value);renderVisualScriptNodes();};
$("vs-generate").onclick=generateVisualScript;
$("vs-clear").onclick=()=>{visualScriptNodes=[];renderVisualScriptNodes();$("vs-status").textContent="Visual blocks cleared.";};
$("project-add-js").onclick=createJavaScriptFile;
renderVisualScriptNodes();
document.querySelectorAll("[data-project-add]").forEach(button=>button.addEventListener("click",()=>{const type=button.dataset.projectAdd;const names={entity:"my_entity",block:"my_block",feature:"my_feature",feature_rule:"my_feature_rule",custom:"custom_file"};$("project-file-type").value=type;$("project-file-name").value=names[type]||"new_file";addProjectFile();}));
$("project-create").onclick=createProject;$("project-back").onclick=()=>{$("addon-editor").classList.add("hidden");$("addon-home").classList.remove("hidden");activeProjectId=null;renderRecentProjects()};$("project-add-file").onclick=addProjectFile;$("project-save-file").onclick=saveProjectFile;$("project-delete-file").onclick=deleteProjectFile;$("project-validate-file").onclick=()=>{const f=currentProject()?.files.find(x=>x.id===activeFileId);if(f&&f.path.toLowerCase().endsWith(".js")){$("project-file-status").textContent="JavaScript is ready to save. Test it in Minecraft with the Script API enabled.";return;}try{JSON.parse($("project-json-content").value);$("project-file-status").textContent="✓ Valid JSON";}catch(e){$("project-file-status").textContent="Invalid JSON: "+e.message;}};$("project-export").onclick=exportProject;
["project-name","project-desc","project-namespace"].forEach(id=>$(id).addEventListener("change",updateProjectMeta));

$("json-check").onclick=()=>{try{JSON.parse($("json-input").value);$("json-result").textContent="✓ Valid JSON";$("json-result").style.color="var(--green2)"}catch(e){$("json-result").textContent="✕ "+e.message;$("json-result").style.color="var(--red)"}};
$("json-format").onclick=()=>{try{$("json-input").value=JSON.stringify(JSON.parse($("json-input").value),null,2);$("json-result").textContent="JSON formatted successfully.";$("json-result").style.color="var(--green2)"}catch(e){$("json-result").textContent="✕ "+e.message;$("json-result").style.color="var(--red)"}};
$("json-download").onclick=()=>{try{const data=JSON.stringify(JSON.parse($("json-input").value),null,2);downloadBlob(new Blob([data],{type:"application/json"}),"bedrock-file.json");toast("JSON downloaded.")}catch(e){$("json-result").textContent="✕ Fix JSON errors before downloading.";$("json-result").style.color="var(--red)"}};
$("json-tab-sample").onclick=()=>{$("json-input").value=JSON.stringify({"format_version":"1.20.0","minecraft:entity":{description:{identifier:"creator:example_mob",is_spawnable:true,is_summonable:true,is_experimental:false},components:{"minecraft:health":{value:20,max:20},"minecraft:movement":{value:0.25}}}},null,2);$("json-tab-sample").classList.add("active");$("json-tab-edit").classList.remove("active")};
$("json-tab-edit").onclick=()=>{$("json-tab-edit").classList.add("active");$("json-tab-sample").classList.remove("active")};
refreshManifest();renderFiles();if(/^\/modelmaker\/[^/]+\/[^/]+\/?$/i.test(location.pathname))showPage("model");else showPage("home");
})();
