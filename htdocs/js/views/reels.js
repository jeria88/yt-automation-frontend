// Cola del pipeline ReyPirataChaman: guion -> audio -> storyboard -> render -> publish
const STATUS_LABEL = {
  topic_pending: "esperando tema", script_pending: "generando guion", script_sent: "guion enviado",
  awaiting_audio: "esperando tu audio", audio_received: "audio recibido",
  storyboard_pending: "armando storyboard", storyboard_ready: "listo para render",
  rendering: "renderizando", render_ready: "listo para publicar",
  publishing: "publicando", published: "publicado",
  monitoring: "midiendo métricas", regenerating_hook: "regenerando gancho",
  republishing: "re-publicando", error: "error",
};

const ReelsView = {
  async render(root) {
    let items = [];
    try { items = await Api.get("/api/reel-pipeline"); }
    catch (e) { return root.innerHTML = `<div class="card err">${e.message}</div>`; }

    root.innerHTML = `
      <div class="card">
        <div class="row">
          <button class="btn" id="refillBtn">🔄 Rellenar cola</button>
          <button class="btn" id="refreshBtn">↻ Actualizar</button>
        </div>
      </div>
      <div class="board">${items.map(reelCard).join("") || '<p>Sin guiones todavía.</p>'}</div>`;

    root.querySelector("#refillBtn").onclick = async () => {
      await Api.post("/api/reel-pipeline/fill-backlog", {});
      this.render(root);
    };
    root.querySelector("#refreshBtn").onclick = () => this.render(root);

    root.querySelectorAll("[data-retry]").forEach(b => {
      b.onclick = async () => {
        await Api.post(`/api/reel-pipeline/${b.dataset.retry}/retry-storyboard`, {});
        this.render(root);
      };
    });
    root.querySelectorAll("[data-publish]").forEach(b => {
      b.onclick = async () => {
        await Api.post(`/api/reel-pipeline/${b.dataset.publish}/publish`, {});
        this.render(root);
      };
    });
  }
};

function reelCard(r) {
  const label = STATUS_LABEL[r.status] || r.status;
  const isError = r.status === "error";
  const hook = (r.script_text || "").split("HOOK:")[1]?.split("PROBLEMA:")[0]?.trim() || "";
  return `<div class="ticket ${isError ? 'err' : ''}">
    <strong>#${r.id}</strong> — ${esc(label)}
    ${r.title ? `<div>${esc(r.title)}</div>` : hook ? `<div>${esc(hook.slice(0, 90))}</div>` : ""}
    ${r.last_error ? `<div class="tag">${esc(r.last_error.slice(0, 120))}</div>` : ""}
    ${r.youtube_url ? `<div><a href="${r.youtube_url}" target="_blank">▶ ver en YouTube</a></div>` : ""}
    <div class="move">
      ${isError && r.audio_file_path ? `<button data-retry="${r.id}">↻ reintentar storyboard</button>` : ""}
      ${r.status === "render_ready" ? `<button data-publish="${r.id}">🚀 publicar</button>` : ""}
    </div>
  </div>`;
}
function esc(s) { return (s || "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])); }
