(function(){
const $=id=>document.getElementById(id);
const canvas=$("px-canvas");if(!canvas)return;
const ctx=canvas.getContext("2d",{willReadFrequently:true});
let tool="pencil",color="#83d46b",brush=1,zoom=20,showGrid=true,drawing=false,last=null,undo=[],redo=[];
const palette=["#000000","#ffffff","#7f7f7f","#c3c3c3","#880015","#ed1c24","#ff7f27","#ffca18","#fff200","#a8e61d","#22b14c","#00a2e8","#3f48cc","#a349a4","#b97a57","#ffaec9","#5b3825","#274e13","#134f5c","#1c4587","#351c75","#741b47","#f4cccc","#d9ead3","#cfe2f3","#d9d2e9"];

let activeVanillaPath="",vanillaItems=[],vanillaVisible=48;
const vanillaApi=()=>window.BedrockStudioVanillaTextures;
function autoFitZoom(){const stage=$("px-canvas")?.closest(".pixel-canvas-stage");if(!stage||!stage.clientWidth||!stage.clientHeight)return;const availableWidth=Math.max(1,stage.clientWidth-50),availableHeight=Math.max(1,stage.clientHeight-50);zoom=Math.max(.1,Math.min(32,availableWidth/canvas.width,availableHeight/canvas.height));refreshGrid()}
function setCanvasFromBitmap(bitmap,label){
 canvas.width=bitmap.width;canvas.height=bitmap.height;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;ctx.drawImage(bitmap,0,0);$("px-width").value=canvas.width;$("px-height").value=canvas.height;autoFitZoom();undo=[];redo=[];syncHistory();$("px-active-texture").textContent=label;status(canvas.width+" × "+canvas.height+" px · Vanilla texture loaded");
}
async function openVanillaTexture(path){
 const api=vanillaApi();if(!api)return;const item=api.list().find(x=>x.path===path);if(!item)return;
 try{status("Loading "+item.name+"...");const replacement=api.getReplacement(path);let bitmap;if(replacement)bitmap=await createImageBitmap(replacement);else{const response=await fetch(api.rawUrl(path));if(!response.ok)throw new Error("Could not download this vanilla texture.");bitmap=await createImageBitmap(await response.blob())}activeVanillaPath=path;setCanvasFromBitmap(bitmap,path);renderVanillaPicker();}
 catch(error){status(error.message||"Could not open vanilla texture.");}
}
function renderVanillaPicker(){
 const root=$("px-vanilla-list");if(!root)return;root.innerHTML="";const query=$("px-vanilla-search").value.trim().toLowerCase(),category=$("px-vanilla-category").value;
 const filtered=vanillaItems.filter(item=>(category==="all"||item.category===category)&&(!query||item.path.toLowerCase().includes(query))),shown=filtered.slice(0,vanillaVisible);
 if(!shown.length)root.innerHTML='<small class="hint">No matching vanilla textures.</small>';
 shown.forEach(item=>{const card=document.createElement("button");card.type="button";card.className="pixel-vanilla-card"+(activeVanillaPath===item.path?" selected":"");const img=document.createElement("img");img.loading="lazy";img.alt=item.name;img.src=vanillaApi().rawUrl(item.path);const title=document.createElement("strong");title.textContent=item.name;const path=document.createElement("small");path.textContent=item.path;card.append(img,title,path);if(vanillaApi().getReplacement(item.path)){const changed=document.createElement("small");changed.textContent="Edited";changed.style.color="var(--green2)";card.append(changed)}card.onclick=()=>openVanillaTexture(item.path);root.append(card)});
 $("px-vanilla-more").hidden=shown.length>=filtered.length;$("px-vanilla-more").textContent="Load more ("+(filtered.length-shown.length)+" remaining)";
}
async function loadVanillaPicker(){
 const api=vanillaApi();if(!api)return;$("px-load-vanilla").disabled=true;$("px-vanilla-status").textContent="Loading vanilla texture library...";
 try{if(!api.list().length)await api.load();vanillaItems=api.list();vanillaVisible=48;renderVanillaPicker();$("px-vanilla-status").textContent=vanillaItems.length+" vanilla textures available. Select one to edit."}
 catch(error){$("px-vanilla-status").textContent=error.message||"Could not load vanilla textures."}
 finally{$("px-load-vanilla").disabled=false}
}
function snapshot(){return ctx.getImageData(0,0,canvas.width,canvas.height)}
function remember(){undo.push(snapshot());if(undo.length>80)undo.shift();redo=[];syncHistory()}
function syncHistory(){$("px-undo").disabled=!undo.length;$("px-redo").disabled=!redo.length}
function status(s){$("px-status").textContent=s}
function refreshGrid(){const size=Math.max(.1,zoom);$("px-canvas-wrap").style.width=(canvas.width*size)+"px";$("px-canvas-wrap").style.height=(canvas.height*size)+"px";$("px-canvas").style.width="100%";$("px-canvas").style.height="100%";$("px-grid-overlay").style.backgroundSize=size+"px "+size+"px";$("px-grid-overlay").style.display=showGrid&&size>=5?"block":"none";$("px-zoom-label").textContent=Math.round(zoom/20*100)+"%";$("px-grid").textContent=showGrid?"Grid ✓":"Grid";$("px-grid").setAttribute("aria-pressed",String(showGrid))}
function coords(e){const r=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(canvas.width-1,Math.floor((e.clientX-r.left)/r.width*canvas.width))),y:Math.max(0,Math.min(canvas.height-1,Math.floor((e.clientY-r.top)/r.height*canvas.height)))}}
function paintAt(x,y){const half=Math.floor(brush/2);ctx.fillStyle=tool==="eraser"?"rgba(0,0,0,0)":color;if(tool==="eraser")ctx.clearRect(x-half,y-half,brush,brush);else ctx.fillRect(x-half,y-half,brush,brush)}
function line(x0,y0,x1,y1){let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,err=dx+dy;while(true){paintAt(x0,y0);if(x0===x1&&y0===y1)break;const e2=2*err;if(e2>=dy){err+=dy;x0+=sx}if(e2<=dx){err+=dx;y0+=sy}}}
function flood(x,y){const image=ctx.getImageData(0,0,canvas.width,canvas.height),d=image.data,w=canvas.width,h=canvas.height,idx=(y*w+x)*4,target=[d[idx],d[idx+1],d[idx+2],d[idx+3]],hex=color.slice(1),replacement=[parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4,6),16),255];if(target.every((v,i)=>v===replacement[i]))return;const match=(p)=>d[p]===target[0]&&d[p+1]===target[1]&&d[p+2]===target[2]&&d[p+3]===target[3],stack=[[x,y]];while(stack.length){const [cx,cy]=stack.pop();if(cx<0||cy<0||cx>=w||cy>=h)continue;const p=(cy*w+cx)*4;if(!match(p))continue;d[p]=replacement[0];d[p+1]=replacement[1];d[p+2]=replacement[2];d[p+3]=255;stack.push([cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1])}ctx.putImageData(image,0,0)}
function pick(x,y){const p=ctx.getImageData(x,y,1,1).data;if(!p[3])return;color="#"+[p[0],p[1],p[2]].map(v=>v.toString(16).padStart(2,"0")).join("");$("px-color").value=color;$("px-color-label").textContent=color.toUpperCase();setTool("pencil")}
function setTool(next){tool=next;document.querySelectorAll(".pixel-tool").forEach(b=>b.classList.toggle("active",b.dataset.tool===tool))}
function setColor(next){color=next.toLowerCase();$("px-color").value=color;$("px-color-label").textContent=color.toUpperCase()}
function renderPalette(){const p=$("px-palette");palette.forEach(c=>{const b=document.createElement("button");b.type="button";b.className="pixel-swatch";b.style.background=c;b.title=c;b.setAttribute("aria-label","Color "+c);b.onclick=()=>setColor(c);p.append(b)})}
function start(e){e.preventDefault();const p=coords(e);if(tool==="eyedropper"){pick(p.x,p.y);return}if(tool==="fill"){remember();flood(p.x,p.y);return}remember();drawing=true;last=p;canvas.setPointerCapture(e.pointerId);paintAt(p.x,p.y)}
function move(e){const p=coords(e);$("px-coords").textContent="X: "+p.x+" Y: "+p.y;if(!drawing)return;e.preventDefault();line(last.x,last.y,p.x,p.y);last=p}
function stop(){if(!drawing)return;drawing=false;last=null;status(canvas.width+" × "+canvas.height+" px · Edited")}
canvas.addEventListener("pointerdown",start);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",stop);canvas.addEventListener("pointercancel",stop);canvas.addEventListener("lostpointercapture",stop);
document.querySelectorAll(".pixel-tool").forEach(b=>b.addEventListener("click",()=>setTool(b.dataset.tool)));
$("px-color").addEventListener("input",e=>setColor(e.target.value));
$("px-brush").addEventListener("input",e=>{brush=+e.target.value;$("px-brush-label").textContent=brush+" px"});
$("px-undo").onclick=()=>{if(!undo.length)return;redo.push(snapshot());ctx.putImageData(undo.pop(),0,0);syncHistory();status("Undo")};
$("px-redo").onclick=()=>{if(!redo.length)return;undo.push(snapshot());ctx.putImageData(redo.pop(),0,0);syncHistory();status("Redo")};
$("px-clear").onclick=()=>{remember();ctx.clearRect(0,0,canvas.width,canvas.height);status("Canvas cleared")};
$("px-resize").onclick=()=>{const w=Math.max(1,Math.min(1024,+$("px-width").value||16)),h=Math.max(1,Math.min(1024,+$("px-height").value||16));remember();const old=document.createElement("canvas");old.width=canvas.width;old.height=canvas.height;old.getContext("2d").drawImage(canvas,0,0);canvas.width=w;canvas.height=h;ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;ctx.drawImage(old,0,0,Math.min(w,old.width),Math.min(h,old.height));$("px-width").value=w;$("px-height").value=h;autoFitZoom();status(w+" × "+h+" px · Resized")};
$("px-zoom-in").onclick=()=>{zoom=Math.min(64,zoom+1);refreshGrid()};
$("px-zoom-out").onclick=()=>{zoom=Math.max(.1,zoom-1);refreshGrid()};
$("px-grid").onclick=()=>{showGrid=!showGrid;refreshGrid()};
$("px-import").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{const img=await createImageBitmap(file);remember();canvas.width=Math.min(1024,img.width);canvas.height=Math.min(1024,img.height);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;ctx.drawImage(img,0,0,canvas.width,canvas.height);$("px-width").value=canvas.width;$("px-height").value=canvas.height;autoFitZoom();status("Imported "+file.name)}catch(err){status("Could not import that image")}e.target.value=""});
async function exportFile(addToPack){const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob){status("PNG export failed");return}const vanillaPath=activeVanillaPath;const name=vanillaPath?vanillaPath.split("/").pop():"bedrock_texture_"+canvas.width+"x"+canvas.height+".png",file=new File([blob],name,{type:"image/png"});if(addToPack&&vanillaPath){try{vanillaApi().save(vanillaPath,file);renderVanillaPicker();status("Saved override: "+vanillaPath);$("px-active-texture").textContent=vanillaPath+" · Edited"}catch(error){status(error.message||"Could not save texture override.")}}else if(addToPack){window.dispatchEvent(new CustomEvent("bedrock-studio-pixel-export",{detail:{file}}));status("Texture sent to Resource Pack Maker")}else{const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);status("PNG exported")}}
$("px-export").onclick=()=>exportFile(false);$("px-add-to-pack").onclick=()=>exportFile(true);
$("px-load-vanilla").onclick=loadVanillaPicker;
$("px-vanilla-search").addEventListener("input",()=>{vanillaVisible=48;renderVanillaPicker()});
$("px-vanilla-category").addEventListener("change",()=>{vanillaVisible=48;renderVanillaPicker()});
$("px-vanilla-more").onclick=()=>{vanillaVisible+=48;renderVanillaPicker()};
$("px-clear-vanilla-selection").onclick=()=>{activeVanillaPath="";$("px-active-texture").textContent="New texture (not a vanilla override)";renderVanillaPicker()};

document.addEventListener("keydown",e=>{if($("page-pixel").classList.contains("hidden")||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();$("px-undo").click()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="y"){e.preventDefault();$("px-redo").click()}else if(e.key.toLowerCase()==="b")setTool("pencil");else if(e.key.toLowerCase()==="e")setTool("eraser");else if(e.key.toLowerCase()==="g")setTool("fill");else if(e.key.toLowerCase()==="i")setTool("eyedropper")});
const canvasStage=$("px-canvas")?.closest(".pixel-canvas-stage");if(canvasStage&&"ResizeObserver"in window){const stageObserver=new ResizeObserver(()=>autoFitZoom());stageObserver.observe(canvasStage)}
renderPalette();refreshGrid();syncHistory();
})();