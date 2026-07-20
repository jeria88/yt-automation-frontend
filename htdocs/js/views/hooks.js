// Biblioteca de ganchos + scrapeo Reddit (opcional)
const HooksView = {
  async render(root) {
    let hooks = [];
    try { hooks = await Api.get("/api/hooks"); }
    catch (e) { return root.innerHTML = `<div class="card err">${e.message}</div>`; }
    root.innerHTML = `
      <div class="card">
        <div class="row">
          <input id="hookText" placeholder="Nuevo gancho..." style="flex:1">
          <input id="hookTags" placeholder="tags" style="width:140px">
          <button class="btn" id="addHook">+ Agregar</button>
          <button class="btn ghost" id="scrapeReddit">Scrapear Reddit</button>
          ${Api.isMock() ? '<span class="tag">mock</span>' : ''}
        </div>
      </div>
      <div class="card"><table><thead><tr><th>Gancho</th><th>Fuente</th><th>Tags</th></tr></thead>
      <tbody>${hooks.map(h=>`<tr><td>${esc(h.text)}</td><td><span class="tag">${esc(h.source)}</span></td><td>${esc(h.tags)}</td></tr>`).join("")}</tbody></table></div>`;
    root.querySelector("#addHook").onclick = async () => {
      const t = root.querySelector("#hookText").value.trim();
      if (!t) return;
      await Api.post("/api/hooks", { text: t, source: "manual", tags: root.querySelector("#hookTags").value.trim() });
      this.render(root);
    };
    root.querySelector("#scrapeReddit").onclick = async () => {
      try {
        const q = prompt("Tema a buscar en Reddit:", "motivacion") || "motivacion";
        const items = await Api.get(`/api/hooks/reddit?query=${encodeURIComponent(q)}`);
        for (const it of items) await Api.post("/api/hooks", { text: it.text, source: "reddit", tags: q });
        this.render(root);
      } catch(e){ alert(e.message); }
    };
  }
};
