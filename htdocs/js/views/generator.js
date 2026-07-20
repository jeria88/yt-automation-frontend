// Generador de guiones estilo Hormozi + filosofía Endonautas
const GeneratorView = {
  async render(root) {
    root.innerHTML = `
      <div class="card">
        <label>Gancho (hook)</label>
        <textarea id="gHook" placeholder="Ej: El tiempo es una ilusión"></textarea>
        <label>Filosofía Endonautas</label>
        <select id="gPhil">
          <option value="espejo">Ley Espejo</option>
          <option value="sombra">Ley Sombra</option>
          <option value="pilares">Ley Pilares</option>
        </select>
        <div class="row" style="margin-top:12px">
          <button class="btn" id="genBtn">Generar guion</button>
          ${Api.isMock() ? '<span class="tag">mock (sin LLM)</span>' : '<span class="tag">LLM vía OpenRouter</span>'}
        </div>
      </div>
      <div class="card"><div id="out" class="preview">El guion aparecerá aquí (estructura hook → problema → agitar → solución → CTA).</div></div>`;
    root.querySelector("#genBtn").onclick = async () => {
      const hook = root.querySelector("#gHook").value.trim();
      const phil = root.querySelector("#gPhil").value;
      if (!hook) return alert("Escribí un gancho");
      root.querySelector("#out").textContent = "Generando...";
      try {
        const r = await Api.post("/api/scripts", { hook, philosophy: phil });
        root.querySelector("#out").textContent = r.body;
      } catch(e){ root.querySelector("#out").textContent = "Error: " + e.message; }
    };
  }
};
