(function(){
"use strict";
if(new URLSearchParams(location.search).get("embed")!=="1")return;
document.documentElement.classList.add("embedded");
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&window.parent!==window){e.preventDefault();window.parent.postMessage("close-project-preview",location.origin);}
});
})();
