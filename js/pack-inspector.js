(function(){
"use strict";
const $=id=>document.getElementById(id);
const fileInput=$("pack-inspector-file"),drop=$("pack-inspector-drop"),status=$("pack-inspector-status");
let lastReport=null;
function bytesLabel(bytes){if(bytes<1024)return bytes+" B";if(bytes<1048576)return (bytes/1024).toFixed(1)+" KB";return (bytes/1048576).toFixed(2)+" MB";}
function addFinding(list,severity,title,detail){list.push({severity,title,detail});}
function uuidOkay(value){return typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);}
function renderFindings(findings){
 const root=$("pack-inspector-findings");root.textContent="";
 if(!findings.length){const d=document.createElement("div");d.className="inspector-finding";d.textContent="No issues found by these checks.";root.append(d);return;}
 findings.forEach(f=>{const row=document.createElement("div");row.className="inspector-finding";const tag=document.createElement("span");tag.className="inspector-tag "+f.severity;tag.textContent=f.severity.toUpperCase();const body=document.createElement("div");const title=document.createElement("strong");title.textContent=f.title;const detail=document.createElement("small");detail.textContent=f.detail;body.append(title,detail);row.append(tag,body);root.append(row);});
}
function renderInventory(inventory){
 const root=$("pack-inspector-inventory");root.textContent="";
 inventory.forEach(item=>{const row=document.createElement("div");row.className="project-row";const meta=document.createElement("div");meta.className="project-meta";const title=document.createElement("strong");title.textContent=item.label;const detail=document.createElement("small");detail.textContent=item.count+" file(s)";meta.append(title,detail);row.append(meta);root.append(row);});
}
function renderReport(report){
 $("pack-inspector-results").classList.remove("hidden");
 const summary=$("pack-inspector-summary");summary.textContent="";
 const stats=[["File",report.fileName],["Archive size",bytesLabel(report.fileSize)],["Files inside",String(report.fileCount)],["Manifests",String(report.manifestCount)],["JSON files",String(report.jsonCount)]];
 stats.forEach(([k,v])=>{const row=document.createElement("div");row.className="inspector-stat";const label=document.createElement("span");label.textContent=k;const value=document.createElement("strong");value.textContent=v;row.append(label,value);summary.append(row);});
 const errors=report.findings.filter(x=>x.severity==="error").length,warnings=report.findings.filter(x=>x.severity==="warning").length,success=report.findings.filter(x=>x.severity==="success").length;
 $("pack-inspector-counts").textContent=errors+" error(s) · "+warnings+" warning(s) · "+success+" passed checks";
 renderFindings(report.findings);renderInventory(report.inventory);
 $("pack-inspector-report-json").disabled=false;$("pack-inspector-report-txt").disabled=false;
}
async function inspect(file){
 if(!file)return;
 lastReport=null;$("pack-inspector-report-json").disabled=true;$("pack-inspector-report-txt").disabled=true;
 $("pack-inspector-results").classList.add("hidden");
 if(!window.JSZip){status.textContent="ZIP reader did not load. Check your internet connection and reload Bedrock Studio.";return;}
 if(!/\.(mcpack|mcaddon|zip)$/i.test(file.name)){status.textContent="Choose a .mcpack, .mcaddon, or .zip archive.";return;}
 status.textContent="Reading "+file.name+"…";
 try{
  const zip=await JSZip.loadAsync(file),entries=Object.values(zip.files).filter(x=>!x.dir),findings=[],jsonDocs=[],manifestDocs=[],inventoryMap=new Map();
  for(const entry of entries){
   const path=entry.name.replace(/\\/g,"/"),ext=path.split(".").pop().toLowerCase();
   const category=ext==="json"?"JSON files":(["png","jpg","jpeg","webp"].includes(ext)?"Images":(["ogg","wav","mp3"].includes(ext)?"Audio":(["geo","png"].includes(ext)?"Models / textures":(path.toLowerCase().includes("animation")?"Animation assets":"Other files"))));
   inventoryMap.set(category,(inventoryMap.get(category)||0)+1);
   if(ext==="json"){
    try{const parsed=JSON.parse(await entry.async("string"));jsonDocs.push({path,data:parsed});if(path.split("/").pop().toLowerCase()==="manifest.json")manifestDocs.push({path,data:parsed});}
    catch(error){addFinding(findings,"error","Invalid JSON",path+" — "+error.message);}
   }
  }
  if(!manifestDocs.length)addFinding(findings,"warning","No manifest.json found","A Bedrock pack normally needs a manifest.json at the root of each pack folder.");
  const uuidOwners=new Map(),manifestUuids=new Set();
  manifestDocs.forEach(({path,data})=>{
   const header=data&&data.header,modules=data&&data.modules;
   if(!header||typeof header!=="object"){addFinding(findings,"error","Manifest header missing",path+" does not contain a valid header object.");return;}
   if(!uuidOkay(header.uuid))addFinding(findings,"error","Invalid header UUID",path+" has a missing or malformed header UUID.");
   else{manifestUuids.add(header.uuid.toLowerCase());if(uuidOwners.has(header.uuid.toLowerCase()))addFinding(findings,"error","Duplicate UUID",path+" and "+uuidOwners.get(header.uuid.toLowerCase())+" use the same header UUID.");else uuidOwners.set(header.uuid.toLowerCase(),path);}
   if(!header.name||typeof header.name!=="string")addFinding(findings,"warning","Pack name missing",path+" has no header.name.");
   if(!Array.isArray(header.version)||header.version.length!==3||header.version.some(x=>!Number.isInteger(x)||x<0))addFinding(findings,"error","Invalid pack version",path+" should use a three-number version array such as [1,0,0].");
   if(!Array.isArray(modules)||!modules.length)addFinding(findings,"error","Modules missing",path+" should contain at least one module.");
   else modules.forEach((module,index)=>{if(!uuidOkay(module.uuid))addFinding(findings,"error","Invalid module UUID",path+" module "+(index+1)+" has a missing or malformed UUID.");else{const id=module.uuid.toLowerCase();if(uuidOwners.has(id))addFinding(findings,"error","Duplicate UUID",path+" module "+(index+1)+" duplicates "+uuidOwners.get(id)+".");else uuidOwners.set(id,path+" module "+(index+1));}if(!module.type)addFinding(findings,"warning","Module type missing",path+" module "+(index+1)+" has no type.");});
   (Array.isArray(data.dependencies)?data.dependencies:[]).forEach((dep,index)=>{if(!uuidOkay(dep.uuid))addFinding(findings,"error","Invalid dependency UUID",path+" dependency "+(index+1)+" has an invalid UUID.");else if(!Array.isArray(dep.version)||dep.version.length!==3)addFinding(findings,"warning","Dependency version format",path+" dependency "+(index+1)+" should include a three-number version.");});
  });
  if(manifestDocs.length)addFinding(findings,"success","Manifest files found",manifestDocs.length+" manifest file(s) were parsed.");
  if(jsonDocs.length)addFinding(findings,"success","JSON files parsed",jsonDocs.length+" JSON file(s) were checked for syntax.");
  if(entries.some(x=>/\.(png|jpe?g|webp)$/i.test(x.name)))addFinding(findings,"success","Image assets found","The archive contains image files.");
  if(entries.some(x=>/\.mcfunction$/i.test(x.name)))addFinding(findings,"success","Functions found","The archive contains .mcfunction files.");
  if(!findings.length)addFinding(findings,"success","Archive readable","The archive opened successfully.");
  const inventory=Array.from(inventoryMap,([label,count])=>({label,count})).sort((x,y)=>x.label.localeCompare(y.label));
  lastReport={fileName:file.name,fileSize:file.size,fileCount:entries.length,manifestCount:manifestDocs.length,jsonCount:jsonDocs.length,findings,inventory,checkedAt:new Date().toISOString()};
  renderReport(lastReport);status.textContent="Inspection complete: "+file.name;
 }catch(error){status.textContent="Could not inspect this archive: "+(error&&error.message||String(error));}
}
fileInput.addEventListener("change",()=>{inspect(fileInput.files&&fileInput.files[0]);});
["dragenter","dragover"].forEach(name=>drop.addEventListener(name,event=>{event.preventDefault();drop.classList.add("dragover");}));
["dragleave","drop"].forEach(name=>drop.addEventListener(name,event=>{event.preventDefault();drop.classList.remove("dragover");}));
drop.addEventListener("drop",event=>{const file=event.dataTransfer&&event.dataTransfer.files&&event.dataTransfer.files[0];if(file)inspect(file);});
function download(content,type,name){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("pack-inspector-report-json").addEventListener("click",()=>{if(lastReport)download(JSON.stringify(lastReport,null,2),"application/json","bedrock-pack-inspection.json");});
$("pack-inspector-report-txt").addEventListener("click",()=>{if(!lastReport)return;const lines=["BEDROCK STUDIO — PACK INSPECTION","File: "+lastReport.fileName,"Size: "+bytesLabel(lastReport.fileSize),"Files: "+lastReport.fileCount,"Manifests: "+lastReport.manifestCount,"JSON files: "+lastReport.jsonCount,"","FINDINGS",...lastReport.findings.map(f=>"["+f.severity.toUpperCase()+"] "+f.title+" — "+f.detail),"","INVENTORY",...lastReport.inventory.map(x=>x.label+": "+x.count)];download(lines.join("\n"),"text/plain","bedrock-pack-inspection.txt");});
})();