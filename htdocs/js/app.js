// Router + login
const VIEWS = {
  pipeline: PipelineView, hooks: HooksView, generator: GeneratorView,
  calendar: CalendarView, stats: StatsView, reels: ReelsView,
};
let current = "reels";

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.remove("hidden");
  setTimeout(() => t.classList.add("hidden"), 2500);
}

function showApp() {
  document.getElementById("login").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  navigate(current);
}

function navigate(view) {
  current = view;
  document.querySelectorAll(".navbtn").forEach(b => b.classList.toggle("active", b.dataset.view === view));
  const root = document.getElementById("view");
  root.innerHTML = "";
  (VIEWS[view] || PipelineView).render(root).catch(e => root.innerHTML = `<div class="card err">${e.message}</div>`);
}

document.addEventListener("DOMContentLoaded", () => {
  // Si ya hay token guardado, ir directo a la app
  if (localStorage.getItem("yt_token")) { showApp(); }

  document.getElementById("loginBtn").onclick = () => {
    const token = document.getElementById("token").value.trim();
    const base = document.getElementById("apiBase").value.trim();
    if (!token) { document.getElementById("loginErr").textContent = "Ingresá un token"; return; }
    Api.setAuth(token, base);
    if (base) {
      Api.get("/api/videos").then(() => showApp()).catch(e => {
        document.getElementById("loginErr").textContent = "No conecta con el backend: " + e.message;
        Api.clearAuth();
      });
    } else {
      showApp(); // modo mock
    }
  };

  document.querySelectorAll(".navbtn").forEach(b => b.onclick = () => navigate(b.dataset.view));
  document.getElementById("logout").onclick = () => { Api.clearAuth(); location.reload(); };
});
