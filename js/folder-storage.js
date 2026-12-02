const DB_NAME="bedrock-studio-storage";
const STORE_NAME="settings";
const KEY="export-folder";
let directoryHandle=null;
let permissionGranted=false;
function openDb(){return new Promise((resolve,reject)=>{const request=indexedDB.open(DB_NAME,1);request.onupgradeneeded=()=>request.result.createObjectStore(STORE_NAME);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
async function storeHandle(handle){const db=await openDb();await new Promise((resolve,reject)=>{const tx=db.transaction(STORE_NAME,"readwrite");tx.objectStore(STORE_NAME).put(handle,KEY);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});db.close();}
async function loadHandle(){const db=await openDb();const value=await new Promise((resolve,reject)=>{const tx=db.transaction(STORE_NAME,"readonly");const request=tx.objectStore(STORE_NAME).get(KEY);request.onsuccess=()=>resolve(request.result||null);request.onerror=()=>reject(request.error);});db.close();return value;}
function updateButton(){const button=document.getElementById("choose-save-folder");if(button)button.textContent=directoryHandle?(permissionGranted?"Save folder: ":"Reconnect save folder: ")+directoryHandle.name:"Choose save folder";}
async function chooseFolder(){
 if(!window.showDirectoryPicker){alert("Folder selection is not supported in this browser. Downloads will use your browser's normal save location.");return;}
 try{
  if(directoryHandle){
   let permission=await directoryHandle.queryPermission({mode:"readwrite"});
   if(permission!=="granted")permission=await directoryHandle.requestPermission({mode:"readwrite"});
   permissionGranted=permission==="granted";
   if(permissionGranted){updateButton();alert("Save folder reconnected. New exports will be saved there.");return;}
  }
  directoryHandle=await window.showDirectoryPicker({id:"bedrock-studio-exports",mode:"readwrite"});
  const permission=await directoryHandle.requestPermission({mode:"readwrite"});
  permissionGranted=permission==="granted";
  if(!permissionGranted){directoryHandle=null;await storeHandle(null);alert("Folder access was not granted. You can still download files normally.");}
  else{await storeHandle(directoryHandle);alert("Save folder selected and remembered for next time.");}
  updateButton();
 }catch(error){if(error.name!=="AbortError")alert("Could not select that folder: "+error.message);}
}
async function save(blob,name){
 if(!directoryHandle||!permissionGranted)return false;
 try{
  const permission=await directoryHandle.queryPermission({mode:"readwrite"});
  if(permission!=="granted"){permissionGranted=false;updateButton();return false;}
  const fileHandle=await directoryHandle.getFileHandle(name,{create:true});
  const writable=await fileHandle.createWritable();
  await writable.write(blob);await writable.close();return true;
 }catch(error){alert("Could not save to the selected folder. The browser download will be used instead.");return false;}
}
async function init(){
 try{directoryHandle=await loadHandle();if(directoryHandle)permissionGranted=(await directoryHandle.queryPermission({mode:"readwrite"}))==="granted";}
 catch(error){directoryHandle=null;permissionGranted=false;}
 updateButton();
 const button=document.getElementById("choose-save-folder");
 if(button)button.addEventListener("click",chooseFolder);
}
window.BedrockStorage={hasFolder:()=>!!directoryHandle&&permissionGranted,save};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
