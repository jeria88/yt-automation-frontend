// Cliente API: si apiBase está vacío, usa un mock local en memoria.
const Api = (() => {
  let token = localStorage.getItem("yt_token") || "";
  let base = localStorage.getItem("yt_base") || "";

  function setAuth(t, b) {
    token = t; base = b || "";
    localStorage.setItem("yt_token", token);
    localStorage.setItem("yt_base", base);
  }
  function clearAuth() { token = ""; base = ""; localStorage.removeItem("yt_token"); localStorage.removeItem("yt_base"); }
  function isMock() { return !base; }

  async function req(method, path, body) {
    if (isMock()) return mock(method, path, body);
    const r = await fetch(base + path, {
      method,
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (r.status === 401) throw new Error("Token inválido");
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }

  // ---------- Mock local (sin backend) ----------
  const store = { videos: [], hooks: [], scripts: [], posts: [] };
  let _id = 1;
  const STAGES = ["idea","guion","audio","edicion","miniatura","publicado"];
  function mock(method, path, body) {
    return new Promise((resolve) => setTimeout(() => {
      if (path === "/api/videos" && method === "GET") return resolve([...store.videos]);
      if (path === "/api/videos" && method === "POST") {
        const v = { id: _id++, title: body.title, stage: body.stage || "idea", hook_id: null, notes: "", due: null };
        store.videos.push(v); return resolve(v);
      }
      const m = path.match(/^\/api\/videos\/(\d+)$/);
      if (m && method === "PATCH") {
        const v = store.videos.find(x => x.id == m[1]); v.stage = body.stage; return resolve(v);
      }
      if (path === "/api/hooks" && method === "GET") return resolve([...store.hooks]);
      if (path === "/api/hooks" && method === "POST") {
        const h = { id: _id++, text: body.text, source: body.source || "manual", tags: body.tags || "" };
        store.hooks.push(h); return resolve(h);
      }
      if (path === "/api/hooks/reddit" && method === "GET") {
        const q = new URLSearchParams(path.split("?")[1]).get("query") || "motivacion";
        return resolve([
          { text: `Gancho mock sobre ${q} (conecta API real para Reddit)`, source: "reddit", tags: q },
          { text: `Otra idea viral de ${q}`, source: "reddit", tags: q },
        ]);
      }
      if (path === "/api/scripts" && method === "POST") {
        const body5 = `HOOK:\n${body.hook}\n\nPROBLEMA:\n(descripción)\n\nAGITAR:\n(tensión)\n\nSOLUCION:\n(filosofía ${body.philosophy})\n\nCTA:\n(suscríbete)`;
        return resolve({ id: _id++, body: body5, philosophy: body.philosophy });
      }
      if (path === "/api/posts" && method === "GET") return resolve([...store.posts]);
      if (path === "/api/posts" && method === "POST") {
        const p = { id: _id++, video_id: body.video_id, scheduled_at: body.scheduled_at, status: "planned", platform: body.platform };
        store.posts.push(p); return resolve(p);
      }
      if (path === "/api/stats" && method === "GET") {
        const by_stage = {};
        store.videos.forEach(v => by_stage[v.stage] = (by_stage[v.stage]||0)+1);
        return resolve({ total: store.videos.length, by_stage, upcoming: store.posts.map(p=>({video_id:p.video_id,scheduled_at:p.scheduled_at})) });
      }
      return resolve([]);
    }, 120));
  }

  return {
    setAuth, clearAuth, isMock,
    get: (p) => req("GET", p),
    post: (p, b) => req("POST", p, b),
    patch: (p, b) => req("PATCH", p, b),
    STAGES,
  };
})();
