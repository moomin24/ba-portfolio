(function(){
"use strict";
if(!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
const dialog=document.createElement("dialog");
dialog.className="project-modal";
dialog.setAttribute("aria-labelledby","project-modal-title");
const bar=document.createElement("div");bar.className="project-modal-bar";
const title=document.createElement("strong");title.id="project-modal-title";
const actions=document.createElement("div");actions.className="project-modal-actions";
const full=document.createElement("a");full.textContent="Open full page ↗";full.target="_blank";full.rel="noopener noreferrer";
const close=document.createElement("button");close.type="button";close.className="project-modal-close";close.textContent="×";close.setAttribute("aria-label","Close project preview");
actions.append(full,close);bar.append(title,actions);
const frame=document.createElement("iframe");frame.className="project-modal-frame";frame.title="Project file reader";
dialog.append(bar,frame);document.body.append(dialog);
let trigger=null;
function dismiss(){if(dialog.open)dialog.close();}
close.addEventListener("click",dismiss);
dialog.addEventListener("click",e=>{
 if(e.target!==dialog)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
});
dialog.addEventListener("close",()=>{
 document.documentElement.classList.remove("project-modal-open");
 frame.removeAttribute("src");
 if(trigger&&trigger.isConnected)trigger.focus();
 trigger=null;
});
window.addEventListener("message",e=>{
 if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data==="close-project-preview")dismiss();
});
document.addEventListener("click",e=>{
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest("a[href]");if(!a)return;
 let u;try{u=new URL(a.href,location.href);}catch(_){return;}
 if(u.origin!==location.origin||!u.pathname.endsWith("/project.html")||!u.searchParams.get("id"))return;
 e.preventDefault();trigger=a;
 const heading=a.closest(".card")?.querySelector("h3");
 title.textContent=heading?heading.textContent:"Project preview";
 frame.title=title.textContent+" file reader";
 full.href=u.href;
 u.searchParams.set("embed","1");frame.src=u.href;
 document.documentElement.classList.add("project-modal-open");
 dialog.showModal();close.focus();
});
})();
