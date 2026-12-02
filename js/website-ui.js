(function(){
"use strict";
const $=id=>document.getElementById(id);
const ids=["web-nine-top","web-nine-right","web-nine-bottom","web-nine-left","web-nine-width","web-nine-height","web-nine-label"];
let imageFile=null,imageUrl="",imageData="";
const number=id=>Math.max(0,Number($(id).value)||0);
function cssText(){
 if(!imageData)return "/* Upload an image to generate nine-slice CSS. */";
 const t=number("web-nine-top"),r=number("web-nine-right"),b=number("web-nine-bottom"),l=number("web-nine-left");
 return ".nine-slice-button {\n"+
 "  display: inline-grid;\n  place-items: center;\n  box-sizing: border-box;\n"+
 "  border-style: solid;\n  border-color: transparent;\n"+
 "  border-width: "+t+"px "+r+"px "+b+"px "+l+"px;\n"+
 "  border-image-source: url(\""+imageData+"\");\n"+
 "  border-image-slice: "+t+" "+r+" "+b+" "+l+" fill;\n"+
 "  border-image-width: "+t+"px "+r+"px "+b+"px "+l+"px;\n"+
 "  border-image-repeat: stretch;\n}\n\n"+
 "/* Example: <button class=\"nine-slice-button\">"+$("web-nine-label").value.replace(/[<>]/g,"")+" </button> */";
}
function update(){
 const preview=$("web-nine-preview"),t=number("web-nine-top"),r=number("web-nine-right"),b=number("web-nine-bottom"),l=number("web-nine-left");
 const width=Math.min(900,Math.max(80,Number($("web-nine-width").value)||260)),height=Math.min(400,Math.max(36,Number($("web-nine-height").value)||76));
 preview.style.width=width+"px";preview.style.height=height+"px";preview.textContent=$("web-nine-label").value||"BUTTON";
 preview.style.borderWidth=t+"px "+r+"px "+b+"px "+l+"px";
 if(imageUrl){
  preview.style.borderImageSource="url("+JSON.stringify(imageUrl)+")";
  preview.style.borderImageSlice=t+" "+r+" "+b+" "+l+" fill";
  preview.style.borderImageWidth=t+"px "+r+"px "+b+"px "+l+"px";
  preview.style.background="transparent";
  $("web-nine-status").textContent="Previewing "+imageFile.name+" · "+width+" × "+height+" px.";
 }else{
  preview.style.borderImageSource="none";preview.style.background="#294137";
  $("web-nine-status").textContent="Upload a button image to start.";
 }
 $("web-nine-css").textContent=cssText();
}
$("web-nine-image").addEventListener("change",async event=>{
 const file=event.target.files&&event.target.files[0];if(!file)return;
 if(!/^image\/(png|jpeg|webp)$/.test(file.type)){ $("web-nine-status").textContent="Choose a PNG, JPG, or WEBP image.";event.target.value="";return; }
 imageFile=file;if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl=URL.createObjectURL(file);
 const reader=new FileReader();reader.onload=()=>{imageData=String(reader.result||"");update();};reader.onerror=()=>{$("web-nine-status").textContent="Could not read that image.";};reader.readAsDataURL(file);
});
ids.forEach(id=>$(id).addEventListener("input",update));
[["web-nine-small",150,52],["web-nine-medium",260,76],["web-nine-large",390,104]].forEach(([id,w,h])=>$(id).addEventListener("click",()=>{$("web-nine-width").value=w;$("web-nine-height").value=h;update();}));
$("web-nine-copy").addEventListener("click",async()=>{
 if(!imageData){$("web-nine-status").textContent="Upload an image before copying CSS.";return;}
 try{await navigator.clipboard.writeText(cssText());$("web-nine-status").textContent="CSS copied to clipboard.";}
 catch(error){$("web-nine-status").textContent="Clipboard access is unavailable. Use Download CSS instead.";}
});
$("web-nine-download").addEventListener("click",()=>{
 if(!imageData){$("web-nine-status").textContent="Upload an image before downloading CSS.";return;}
 const blob=new Blob([cssText()],{type:"text/css"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="nine-slice-button.css";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
update();
})();