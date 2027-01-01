(function(){
"use strict";
const $=id=>document.getElementById(id);
const id=new URLSearchParams(location.search).get("id");
const embedded=document.documentElement.classList.contains("embedded");
const kindLabel={pdf:"PDF",slides:"Slides",code:"Code",link:"Link",file:"File",image:"Image"};
let project,active,doc,page=1,zoom=1,renderTask,renderVersion=0,loadVersion=0,lib;
function localOrWeb(value){
 if(typeof value!=="string"||!value)return null;
 try{const u=new URL(value,location.href);return ["https:","http:"].includes(u.protocol)?u.href:null;}catch(_){return null;}
}
function showMessage(message){const p=document.createElement("p");p.className="reader-message";p.textContent=message;$("viewer").replaceChildren(p);}
function setError(message){$("reader-error").textContent=message;$("reader-error").hidden=false;}
function currentFiles(){return Array.isArray(project.artifacts)?project.artifacts.filter(f=>f&&localOrWeb(f.path)):[];}
function mark(file){document.querySelectorAll(".file-choice").forEach(b=>b.setAttribute("aria-current",String(b.dataset.id===file.id)));}
function updateControls(){
 $("page-number").value=page;$("page-number").max=doc?doc.numPages:1;
 $("page-count").textContent=doc?"/ "+doc.numPages:"";
 $("prev").disabled=!doc||page<=1;$("next").disabled=!doc||page>=doc.numPages;
 $("zoom-out").disabled=zoom<=0.5;$("zoom-in").disabled=zoom>=3;
 $("fit").textContent="⛶";$("fit").setAttribute("aria-label","Fit page");$("fit").title="Fit page · "+Math.round(zoom*100)+"%";
}
async function render(){
 if(!doc)return;const version=++renderVersion;
 if(renderTask){try{renderTask.cancel();}catch(_){}renderTask=null;}
 try{
  const pdfPage=await doc.getPage(page);if(version!==renderVersion)return;
  const base=pdfPage.getViewport({scale:1});
  const area=$("viewer"),style=getComputedStyle(area);
  const availableWidth=Math.max(1,area.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight));
  const availableHeight=Math.max(1,area.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom));
  const widthFit=availableWidth/base.width;
  const fit=embedded?Math.min(widthFit,availableHeight/base.height):widthFit;
  const viewport=pdfPage.getViewport({scale:fit*zoom});
  const ratio=Math.min(window.devicePixelRatio||1,2);
  const canvas=document.createElement("canvas");canvas.width=Math.floor(viewport.width*ratio);canvas.height=Math.floor(viewport.height*ratio);
  canvas.style.width=Math.floor(viewport.width)+"px";canvas.style.height=Math.floor(viewport.height)+"px";
  canvas.setAttribute("role","img");canvas.setAttribute("aria-label","PDF page "+page+" of "+doc.numPages);
  const task=pdfPage.render({canvasContext:canvas.getContext("2d"),viewport,transform:ratio===1?null:[ratio,0,0,ratio,0,0]});renderTask=task;
  await task.promise;if(version!==renderVersion)return;
  area.replaceChildren(canvas);updateControls();
 }catch(e){if(e?.name!=="RenderingCancelledException"&&version===renderVersion)showMessage("Unable to render this page. Use Open original to read the PDF.");}
}
async function pdfLibrary(){
 if(!lib){lib=await import("./vendor/pdfjs/pdf.min.mjs");lib.GlobalWorkerOptions.workerSrc="./vendor/pdfjs/pdf.worker.min.mjs";}
 return lib;
}
async function openFile(file){
 const token=++loadVersion;renderVersion++;
 if(renderTask){try{renderTask.cancel();}catch(_){}renderTask=null;}
 if(doc){try{doc.destroy();}catch(_){}doc=null;}
 active=file;page=1;zoom=1;mark(file);
 const url=localOrWeb(file.path),kind=file.type||"file";
 $("file-kind").textContent=kindLabel[kind]||"File";$("file-title").textContent=file.title||file.id;
 $("open-file").href=url;$("download-file").href=url;$("download-file").hidden=kind==="link";
 $("pdf-controls").hidden=true;showMessage("Loading "+(file.title||"file")+"…");
 if(kind==="pdf"){
  try{const pdfjs=await pdfLibrary();if(token!==loadVersion)return;
   const loaded=await pdfjs.getDocument({url,isEvalSupported:false,useSystemFonts:true}).promise;if(token!==loadVersion){loaded.destroy();return;}
   doc=loaded;$("pdf-controls").hidden=false;updateControls();await render();
  }catch(_){if(token!==loadVersion)return;const frame=document.createElement("iframe");frame.title=file.title||"PDF viewer";frame.src=url+"#view=FitH";$("viewer").replaceChildren(frame);}
 }else if(kind==="code"){
  try{const res=await fetch(url);if(!res.ok)throw Error();const txt=await res.text();if(token!==loadVersion)return;const pre=document.createElement("pre"),code=document.createElement("code");code.textContent=txt;pre.append(code);$("viewer").replaceChildren(pre);}catch(_){if(token===loadVersion)showMessage("This code file could not be loaded. Use Open original.");}
 }else if(kind==="image"){
  const img=document.createElement("img");img.src=url;img.alt=file.title||"Project image";img.style.maxWidth="100%";$("viewer").replaceChildren(img);
 }else if(kind==="slides"&&/\.pdf(?:[?#]|$)/i.test(url)){openFile({...file,type:"pdf"});}
 else{const p=document.createElement("p");p.className="reader-message";p.textContent=kind==="slides"?"Open or download the slide deck using the links above.":"Use Open original to view this resource."; $("viewer").replaceChildren(p);}
}
$("prev").onclick=()=>{if(doc&&page>1){page--;render();}};
$("next").onclick=()=>{if(doc&&page<doc.numPages){page++;render();}};
$("page-number").onchange=()=>{if(doc){page=Math.max(1,Math.min(doc.numPages,Math.floor(Number($("page-number").value))||1));render();}};
$("zoom-out").onclick=()=>{zoom=Math.max(.5,zoom-.25);render();};
$("zoom-in").onclick=()=>{zoom=Math.min(3,zoom+.25);render();};
$("fit").onclick=()=>{zoom=1;render();};
let resizeTimer;window.addEventListener("resize",()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(doc)render();},180);});
fetch("projects.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(projects=>{
 project=Array.isArray(projects)?projects.find(p=>p.id===id):null;
 if(!project||!currentFiles().length){setError("Project or files not found. Return to All projects.");return;}
 document.title=project.title+" · BA Portfolio";$("project-title").textContent=project.title;$("crumb").textContent=project.title;
 $("project-description").textContent=project.description||"";$("workspace").hidden=false;
 const files=currentFiles();files.forEach(file=>{const b=document.createElement("button");b.type="button";b.className="file-choice";b.dataset.id=file.id;
 const badge=document.createElement("span");badge.className="file-kind-icon";badge.textContent=kindLabel[file.type]||"File";
 const name=document.createElement("span");name.textContent=file.title||file.id;b.append(badge,name);b.onclick=()=>openFile(file);$("file-list").append(b);});
 const wanted=new URLSearchParams(location.search).get("file");openFile(files.find(f=>f.id===wanted)||files[0]);
}).catch(()=>setError("Could not load the project list. Please try again."));
})();
