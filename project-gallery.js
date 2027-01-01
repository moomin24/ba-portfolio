/* Edit projects.json to add or reorder cards. Static HTML remains as a no-JS fallback. */
(function () {
  "use strict";
  const grids = { ba: document.querySelector('[data-gallery="ba"]'), research: document.querySelector('[data-gallery="research"]'), coursework: document.querySelector('[data-gallery="coursework"]'), competition: document.querySelector('[data-gallery="competition"]') };
  if (!grids.ba || !grids.research || !grids.coursework || !grids.competition) return;
  function safeUrl(value) {
    if (!value || typeof value !== "string") return null;
    try {
      const url = new URL(value, document.baseURI);
      return ["https:", "http:"].includes(url.protocol) ? url.href : null;
    } catch (_) { return null; }
  }
  function image(src, className) {
    const img = document.createElement("img");
    img.src = src; img.alt = "";
    if (className) img.className = className;
    return img;
  }
  function makeCard(project) {
    if (!project || typeof project.title !== "string" || !project.cover) throw new Error("Invalid project");
    const article = document.createElement("article");
    article.className = "card" + (project.preview ? " report-card" : "") + (project.style === "brand" ? " brand-card" : "");
    const workspace = typeof project.id === 'string' && Array.isArray(project.artifacts) && project.artifacts.length ? 'project.html?id=' + encodeURIComponent(project.id) : null;
    const url = safeUrl(workspace || project.url);
    const cover = document.createElement(url ? "a" : "div");
    cover.className = "cover" + (project.preview ? " report-cover" : "");
    if (url) {
      cover.href = url; if (!workspace) { cover.target = "_blank"; cover.rel = "noopener noreferrer"; }
      cover.setAttribute("aria-label", "Open " + project.title);
    }
    cover.append(image(project.cover, project.preview ? "cover-logo" : ""));
    if (project.preview) {
      const peek = document.createElement("span"); peek.className = "report-peek"; peek.setAttribute("aria-hidden", "true");
      const paper = document.createElement("span"); paper.className = "peek-paper";
      paper.append(image(project.preview)); peek.append(paper); cover.append(peek);
    }
    const body = document.createElement("div"); body.className = "cardbody";
    const title = document.createElement("h3"); title.textContent = project.title; body.append(title);
    if (project.status) {
      const status = document.createElement("span"); status.className = "project-status"; status.textContent = project.status; body.append(status);
    }
    if (url) {
      const link = document.createElement("a"); link.className = "more"; link.href = url; if (!workspace) { link.target = "_blank"; link.rel = "noopener noreferrer"; }
      link.textContent = project.linkLabel || "View project ↗"; body.append(link);
    }
    article.append(cover, body); return article;
  }
  fetch("projects.json", {cache: "no-cache"})
    .then(response => { if (!response.ok) throw new Error("Project list unavailable"); return response.json(); })
    .then(projects => {
      if (!Array.isArray(projects) || !projects.length) return;
      const cards = { ba: [], research: [], coursework: [], competition: [] };
      projects.forEach(project => { const category = project.category === "competition" ? "competition" : project.category === "research" ? "research" : project.category === "coursework" ? "coursework" : "ba"; cards[category].push(makeCard(project)); });
      Object.keys(grids).forEach(category => grids[category].replaceChildren(...cards[category]));
      const empty = document.querySelector("[data-coursework-empty]");
      if (empty) empty.hidden = cards.coursework.length > 0;
    })
    .catch(() => { /* Keep the static cards if the list cannot be loaded. */ });
})();
