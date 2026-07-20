// Stats agregadas
const StatsView = {
  async render(root) {
    let s;
    try { s = await Api.get("/api/stats"); }
    catch (e) { return root.innerHTML = `<div class="card err">${e.message}</div>`; }
    const byStage = Object.entries(s.by_stage || {}).map(([k,v]) =>
      `<div class="stat"><div class="n">${v}</div><div class="l"><span class="pill"></span>${esc(k)}</div></div>`).join("");
    const upcoming = (s.upcoming||[]).map(u => `<li>${esc(u.scheduled_at||"-")}</li>`).join("") || "<li class='l'>—</li>";
    root.innerHTML = `
      <div class="stat-grid">
        <div class="stat"><div class="n">${s.total}</div><div class="l">Videos totales</div></div>
        ${byStage}
      </div>
      <div class="card" style="margin-top:16px"><h3>Próximas publicaciones</h3><ul>${upcoming}</ul></div>`;
  }
};
