const DB_NAME="bedrock-studio-storage";
const STORE_NAME="settings";
const KEY="export-folder";
let directoryHandle=null;
let permissionGranted=false;
let ready=false;
function openDb(){return new Promise((resolve,reject)=>{const request=indexedDB.open(DB_NAME,1);request.onupgradeneeded=()=>request.result.createObjectStore(STORE_NAME);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
async function storeHandle(handle){const db=await openDb();await new Promise((resolve,reject)=>{const tx=db.transaction(STORE_NAME,"readwrite");tx.objectStore(STORE_NAME).put(handle,KEY);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();}
async function loadHandle(){const db=await openDb();const value=await new Promise((resolve,reject)=>{const tx=db.transaction(STORE_NAME,"readonly");const request=tx.objectStore(STORE_NAME).get(KEY);request.onsuccess=()=>resolve(request.result||null);request.onerror=()=>reject(request.error);});db.close();return value;}
async function clearStoredHandle(){const db=await openDb();await new Promise((resolve,reject)=>{const tx=db.transaction(STORE_NAME,"readwrite");tx.objectStore(STORE_NAME).delete(KEY);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();}
function updateButton(){
 const button=document.getElementById("choose-save-folder"),status=document.getElementById("folder-status");
 if(button)button.textContent=directoryHandle?(permissionGranted?"Save folder: ":"Reconnect save folder: ")+directoryHandle.name:"Choose save folder";
 if(status)status.textContent=!window.showDirectoryPicker?"Direct folder saving is not supported in this browser":!directoryHandle?"Exports will use browser downloads":permissionGranted?"Exports will save directly to "+directoryHandle.name:"Click Reconnect to allow saving to "+directoryHandle.name;
}
async function chooseFolder(){
 if(directoryHandle){
  const unselect=confirm("Do you want to unselect the save folder \""+directoryHandle.name+"\"? Choose OK to disconnect it, or Cancel to keep it selected.");
  if(unselect){
   try{await clearStoredHandle();directoryHandle=null;permissionGranted=false;updateButton();alert("Save folder unselected. Exports will use normal browser downloads.");}
   catch(error){alert("Could not unselect the save folder: "+(error.message||"unknown error"));}
   return;
  }
  try{
   let permission=await directoryHandle.queryPermission({mode:"readwrite"});
   if(permission!=="granted")permission=await directoryHandle.requestPermission({mode:"readwrite"});
   permissionGranted=permission==="granted";updateButton();
   if(permissionGranted)alert("Save folder reconnected. New exports will be written directly into it.");
   else alert("Folder is still selected, but write permission was not granted. Exports will use browser downloads until access is allowed.");
  }catch(error){alert("Could not reconnect the save folder: "+(error.message||"unknown error"));}
  return;
 }
 if(!window.showDirectoryPicker){alert("This browser does not support direct folder saving. Use the browser download option, or open Bedrock Studio in a supported desktop Chromium browser.");return;}
 try{
  directoryHandle=await window.showDirectoryPicker({id:"bedrock-studio-exports",mode:"readwrite"});
  // Persist the directory handle immediately so it survives a page reload,
  // even if the browser asks the user to grant write permission again later.
  await storeHandle(directoryHandle);
  let permission=await directoryHandle.queryPermission({mode:"readwrite"});
  if(permission!=="granted")permission=await directoryHandle.requestPermission({mode:"readwrite"});
  permissionGranted=permission==="granted";
  if(permissionGranted)alert("Save folder selected and remembered. Exports will now be saved directly into "+directoryHandle.name+".");
  else alert("Save folder remembered, but write permission was not granted. After reloading, press Reconnect save folder and allow access.");
  updateButton();
 }catch(error){if(error.name!=="AbortError")alert("Could not select that folder: "+error.message);}
}
let lastError="";
async function ensurePermission(){
 await storageReady;
 if(!directoryHandle)return false;
 try{
  let permission=await directoryHandle.queryPermission({mode:"readwrite"});
  if(permission!=="granted")permission=await directoryHandle.requestPermission({mode:"readwrite"});
  permissionGranted=permission==="granted";updateButton();return permissionGranted;
 }catch(error){lastError=error&&error.message?error.message:"Folder permission was not granted.";permissionGranted=false;updateButton();return false;}
}
async function save(blob,name,subfolder){
 await storageReady;lastError="";
 if(!directoryHandle){lastError="No save folder is selected.";return false;}
 try{
  let permission=await directoryHandle.queryPermission({mode:"readwrite"});
  if(permission!=="granted"){permissionGranted=false;lastError="Folder permission is not granted. Press Reconnect save folder and allow access.";updateButton();return false;}
  let targetDirectory=directoryHandle;
  if(subfolder){
   const safeFolder=String(subfolder).replace(/[\\/]+/g,"_").replace(/[^a-z0-9_-]+/gi,"_").replace(/^_+|_+$/g,"").slice(0,80);
   if(!safeFolder)throw new Error("The add-on folder name is invalid.");
   targetDirectory=await directoryHandle.getDirectoryHandle(safeFolder,{create:true});
  }
  const parts=String(name).split("/").filter(Boolean);
  if(!parts.length)throw new Error("The file path is empty.");
  for(const part of parts.slice(0,-1)){
   const safePart=part.replace(/[^a-z0-9_.-]/gi,"_");
   if(!safePart||safePart==="."||safePart==="..")throw new Error("Invalid folder path.");
   targetDirectory=await targetDirectory.getDirectoryHandle(safePart,{create:true});
  }
  const fileName=parts[parts.length-1].replace(/[^a-z0-9_.-]/gi,"_");
  if(!fileName||fileName==="."||fileName==="..")throw new Error("Invalid file name.");
  const fileHandle=await targetDirectory.getFileHandle(fileName,{create:true});
  const writable=await fileHandle.createWritable();await writable.write(blob);await writable.close();
  permissionGranted=true;updateButton();return true;
 }catch(error){lastError=error&&error.message?error.message:"The browser blocked access to the selected folder.";permissionGranted=false;updateButton();return false;}
}
async function remove(name,subfolder){
 await storageReady;lastError="";if(!directoryHandle){lastError="No save folder is selected.";return false;}
 try{if(await directoryHandle.queryPermission({mode:"readwrite"})!=="granted"){lastError="Folder permission is not granted. Reconnect the save folder.";return false;}
 let targetDirectory=directoryHandle;if(subfolder)targetDirectory=await directoryHandle.getDirectoryHandle(String(subfolder),{create:false});
 const parts=String(name).split("/").filter(Boolean);if(!parts.length)throw new Error("The file path is empty.");
 for(const part of parts.slice(0,-1))targetDirectory=await targetDirectory.getDirectoryHandle(part,{create:false});
 await targetDirectory.removeEntry(parts[parts.length-1]);return true;
 }catch(error){if(error.name==="NotFoundError")return true;lastError=error&&error.message?error.message:"Could not remove the saved file.";return false;}
}
async function removeFolder(name){
 await storageReady;lastError="";if(!directoryHandle){lastError="No save folder is selected.";return false;}
 try{if(await directoryHandle.queryPermission({mode:"readwrite"})!=="granted"){lastError="Folder permission is not granted. Reconnect the save folder.";return false;}
 await directoryHandle.removeEntry(String(name),{recursive:true});return true;
 }catch(error){if(error.name==="NotFoundError")return true;lastError=error&&error.message?error.message:"Could not remove the project folder.";return false;}
}
async function init(){
 try{directoryHandle=await loadHandle();if(directoryHandle)permissionGranted=(await directoryHandle.queryPermission({mode:"readwrite"}))==="granted";}
 catch(error){directoryHandle=null;permissionGranted=false;}
 ready=true;updateButton();
 const button=document.getElementById("choose-save-folder");
 if(button)button.addEventListener("click",chooseFolder);
}
let resolveReady;
const storageReady=new Promise(resolve=>{resolveReady=resolve;});
const initPromise=init().finally(()=>resolveReady());
window.BedrockStorage={ready:initPromise,hasFolder:()=>ready&&!!directoryHandle&&permissionGranted,hasStoredFolder:()=>ready&&!!directoryHandle,get lastError(){return lastError;},ensurePermission,save,remove,removeFolder};
