// Pipeline kanban: 6 columnas por etapa
const PipelineView = {
  async render(root) {
    const stages = Api.STAGES;
    let videos = [];
    try { videos = await Api.get("/api/videos"); }
    catch (e) { return root.innerHTML = `<div class="card err">${e.message}</div>`; }
    const cols = stages.map(st => {
      const items = videos.filter(v => v.stage === st);
      return `<div class="col"><h3>${st}</h3>${items.map(v => ticket(v, stages)).join("")}</div>`;
    }).join("");
    root.innerHTML = `
      <div class="card">
        <div class="row">
          <input id="newTitle" placeholder="Nuevo video..." style="flex:1">
          <button class="btn" id="addVideo">+ Agregar</button>
          ${Api.isMock() ? '<span class="tag">modo mock (sin backend)</span>' : ''}
        </div>
      </div>
      <div class="board">${cols}</div>`;
    root.querySelector("#addVideo").onclick = async () => {
      const t = root.querySelector("#newTitle").value.trim();
      if (!t) return;
      await Api.post("/api/videos", { title: t, stage: "idea" });
      this.render(root);
    };
    root.querySelectorAll(".move button").forEach(b => {
      b.onclick = async () => {
        const id = b.dataset.id, st = b.dataset.stage;
        await Api.patch(`/api/videos/${id}`, { stage: st });
        this.render(root);
      };
    });
  }
};
function ticket(v, stages) {
  const others = stages.filter(s => s !== v.stage);
  return `<div class="ticket">${esc(v.title)}
    <div class="move">${others.slice(0,3).map(s => `<button data-id="${v.id}" data-stage="${s}">→${s}</button>`).join("")}</div>
  </div>`;
}
function esc(s){return (s||"").replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));}
