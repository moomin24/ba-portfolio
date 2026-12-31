(function(){
"use strict";
if(!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal)return;
const dialog=document.createElement("dialog");dialog.className="project-modal";dialog.setAttribute("aria-labelledby","project-modal-title");
const bar=document.createElement("div");bar.className="project-modal-bar";
const title=document.createElement("strong");title.id="project-modal-title";
const actions=document.createElement("div");actions.className="project-modal-actions";
const full=document.createElement("a");full.textContent="Open full page ↗";full.target="_blank";full.rel="noopener noreferrer";
const download=document.createElement("a");download.textContent="Download PDF ↓";download.hidden=true;download.setAttribute("download","");
const close=document.createElement("button");close.type="button";close.className="project-modal-close";close.textContent="×";close.setAttribute("aria-label","Close project preview");
actions.append(full,download,close);bar.append(title,actions);
const frame=document.createElement("iframe");frame.className="project-modal-frame";frame.title="Project file reader";
const preview=document.createElement("section");preview.className="modal-preview";preview.hidden=true;preview.setAttribute("aria-label","PDF preview");
const tools=document.createElement("div");tools.className="modal-preview-tools";
function button(label,aria){const b=document.createElement("button");b.type="button";b.textContent=label;b.setAttribute("aria-label",aria);return b;}
const prev=button("‹","Previous page"),next=button("›","Next page"),zoomButton=button("Zoom in","Zoom in"),fit=button("Fit page","Fit page");
const count=document.createElement("span");count.className="modal-page-count";count.setAttribute("aria-live","polite");
const pager=document.createElement("nav");pager.className="modal-pager";pager.setAttribute("aria-label","PDF page navigation");
const label=document.createElement("span");label.className="pager-label";label.textContent="Page";
const current=document.createElement("span");current.className="pager-current";
const divider=document.createElement("span");divider.className="pager-divider";divider.textContent="/";
const total=document.createElement("span");total.className="pager-total";
count.replaceChildren(label,current,divider,total);
const progress=document.createElement("div");progress.className="pager-progress";progress.setAttribute("aria-label","Jump to page");
const zoomControls=document.createElement("div");zoomControls.className="pager-zoom";
pager.append(prev,count,next);zoomControls.append(zoomButton,fit);
tools.append(pager,progress,zoomControls);
function updatePager(){
 if(!active)return;
 current.textContent=String(page).padStart(2,"0");total.textContent=String(active.count).padStart(2,"0");
 if(progress.childElementCount!==active.count){
  progress.replaceChildren();
  for(let n=1;n<=active.count;n++){
   const b=document.createElement("button");b.type="button";b.className="pager-step";b.setAttribute("aria-label","Go to page "+n);
   b.onclick=()=>{if(active){page=n;zoom=1;showPage();}};progress.append(b);
  }
 }
 Array.from(progress.children).forEach((b,i)=>{
  if(i+1===page)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");
  b.classList.toggle("is-past",i+1<page);
 });
}
const viewport=document.createElement("div");viewport.className="modal-page-viewport";
preview.append(tools,viewport);dialog.append(bar,preview,frame);document.body.append(dialog);
let trigger=null,active=null,page=1,zoom=1,sequence=0;const configs=new Map(),images=new Map();
function pageUrl(c,n){return c.pattern.replace("{page}",String(n).padStart(2,"0"));}
function getImage(url,priority){
 if(!images.has(url)){const im=new Image();im.decoding="async";im.fetchPriority=priority||"low";im.className="modal-page-image";im.src=url;images.set(url,im);}
 return images.get(url);
}
function layout(){
 if(!active||preview.hidden)return;
 const im=viewport.querySelector("img");if(!im)return;
 const w=Math.max(1,viewport.clientWidth-24),h=Math.max(1,viewport.clientHeight-24);
 const scale=Math.min(w/active.width,h/active.height)*zoom;
 im.style.width=Math.floor(active.width*scale)+"px";im.style.height=Math.floor(active.height*scale)+"px";
}
function showPage(){
 if(!active)return;const token=++sequence,c=active;
 updatePager();prev.disabled=page<=1;next.disabled=page>=c.count;
 zoomButton.disabled=zoom>=3;fit.disabled=zoom===1;
 const im=getImage(pageUrl(c,page),"high");im.alt=title.textContent+", page "+page+" of "+c.count;
 viewport.replaceChildren(im);viewport.scrollTop=0;viewport.scrollLeft=0;layout();
 if(!im.complete)im.addEventListener("load",()=>{if(token===sequence)layout();},{once:true});
 if(page<c.count)getImage(pageUrl(c,page+1),"low");
}
prev.onclick=()=>{if(active&&page>1){page--;zoom=1;showPage();}};
next.onclick=()=>{if(active&&page<active.count){page++;zoom=1;showPage();}};
zoomButton.onclick=()=>{zoom=Math.min(3,zoom+.5);fit.disabled=false;layout();zoomButton.disabled=zoom>=3;};
fit.onclick=()=>{zoom=1;fit.disabled=true;zoomButton.disabled=false;viewport.scrollTop=0;viewport.scrollLeft=0;layout();};
function dismiss(){if(dialog.open)dialog.close();}
close.onclick=dismiss;
dialog.addEventListener("click",e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();});
dialog.addEventListener("close",()=>{
 sequence++;active=null;viewport.replaceChildren();preview.hidden=true;frame.hidden=false;frame.removeAttribute("src");download.hidden=true;
 document.documentElement.classList.remove("project-modal-open");if(trigger&&trigger.isConnected)trigger.focus();trigger=null;
});
window.addEventListener("message",e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data==="close-project-preview")dismiss();});
window.addEventListener("resize",layout);
if(window.ResizeObserver)new ResizeObserver(layout).observe(viewport);
document.addEventListener("keydown",e=>{
 if(!dialog.open||!active)return;
 if(e.key==="ArrowLeft"&&page>1){e.preventDefault();prev.click();}
 if(e.key==="ArrowRight"&&page<active.count){e.preventDefault();next.click();}
});
function warm(c){
 if(!c||!c.count||!c.pattern)return;
 getImage(pageUrl(c,1),"high");
 if(navigator.connection?.saveData||window.matchMedia("(prefers-reduced-data: reduce)").matches)return;
 let n=2;const step=()=>{if(n>c.count)return;const im=getImage(pageUrl(c,n++),"low");if(im.complete)setTimeout(step,40);else{im.addEventListener("load",()=>setTimeout(step,40),{once:true});im.addEventListener("error",()=>setTimeout(step,40),{once:true});}};
 if(window.requestIdleCallback)requestIdleCallback(step,{timeout:4000});else setTimeout(step,1500);
}
const configsReady=fetch("projects.json",{cache:"no-cache"}).then(r=>r.json()).then(ps=>{
 ps.forEach(p=>{if(p.id&&p.pagePreview){configs.set(p.id,p.pagePreview);warm(p.pagePreview);}});
}).catch(()=>{});
function open(a,u){
 trigger=a;const heading=a.closest(".card")?.querySelector("h3");title.textContent=heading?heading.textContent:"Project preview";
 full.href=u.href;full.textContent="Open full page ↗";download.hidden=true;
 const id=u.searchParams.get("id"),c=configs.get(id);
 if(c){active=c;page=1;zoom=1;preview.hidden=false;frame.hidden=true;full.href=c.pdf;full.textContent="Open PDF ↗";download.href=c.pdf;download.hidden=false;}
 else{active=null;preview.hidden=true;frame.hidden=false;u.searchParams.set("embed","1");frame.src=u.href;}
 document.documentElement.classList.add("project-modal-open");dialog.showModal();close.focus();
 if(c)showPage();
}
document.addEventListener("click",e=>{
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest("a[href]");if(!a)return;
 let u;try{u=new URL(a.href,location.href);}catch(_){return;}
 if(u.origin!==location.origin||!u.pathname.endsWith("/project.html")||!u.searchParams.get("id"))return;
 e.preventDefault();
 if(configs.size)open(a,u);else configsReady.then(()=>open(a,u));
});
})();
