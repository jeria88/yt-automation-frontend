// Calendario de publicación
const CalendarView = {
  async render(root) {
    let posts = [], videos = [];
    try { posts = await Api.get("/api/posts"); videos = await Api.get("/api/videos"); }
    catch (e) { return root.innerHTML = `<div class="card err">${e.message}</div>`; }
    const opts = videos.map(v => `<option value="${v.id}">${esc(v.title)}</option>`).join("");
    root.innerHTML = `
      <div class="card">
        <div class="row">
          <select id="postVideo" style="flex:1">${opts}</select>
          <input id="postDate" type="datetime-local">
          <button class="btn" id="addPost">Programar</button>
          ${Api.isMock() ? '<span class="tag">mock</span>' : ''}
        </div>
      </div>
      <div class="card"><table><thead><tr><th>Video</th><th>Fecha</th><th>Estado</th></tr></thead>
      <tbody>${posts.map(p => `<tr><td>${esc(titleOf(videos,p.video_id))}</td><td>${esc(p.scheduled_at||"-")}</td><td><span class="tag">${esc(p.status)}</span></td></tr>`).join("")}</tbody></table></div>`;
    root.querySelector("#addPost").onclick = async () => {
      const video_id = parseInt(root.querySelector("#postVideo").value);
      const scheduled_at = root.querySelector("#postDate").value;
      if (!video_id) return;
      await Api.post("/api/posts", { video_id, scheduled_at, platform: "youtube" });
      this.render(root);
    };
  }
};
function titleOf(videos, id){ const v = videos.find(x=>x.id==id); return v ? v.title : "(video #"+id+")"; }
