/* Edição compartilhada dos calendários 2027 (eProtege e APES).
   Quem abre o link com ?editar=CHAVE entra no modo edição (a chave fica salva neste navegador).
   Cada mudança vai para a planilha "Edições dos calendários 2027" pelo Apps Script e fica registrada
   (quem, quando, antes e depois). Todo mundo que abre o calendário já vê o conteúdo atualizado.
   ?editar=sair tira o modo edição deste navegador.
   script: "local" guarda tudo só neste navegador (para teste). */
window.EDICAO = (function () {
  const LS = "edicao_cal_chave";
  const qs = new URLSearchParams(location.search);
  const q = qs.get("editar");
  try {
    if (q === "sair") localStorage.removeItem(LS);
    else if (q) localStorage.setItem(LS, q);
  } catch (e) {}
  let chave = null;
  try { chave = localStorage.getItem(LS); } catch (e) {}

  let cfg = null, log = [], quem = null;
  const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const fmtQuando = iso => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("pt-BR") + " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); };
  const fmtData = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso || "") ? iso.split("-").reverse().join("/") : iso;

  // ---------- backend ----------
  const localKey = () => "edicao_local_" + cfg.cal;
  async function ler() {
    if (cfg.script === "local") { try { return JSON.parse(localStorage.getItem(localKey())) || []; } catch (e) { return []; } }
    if (!cfg.script) return [];
    const r = await fetch(cfg.script + "?acao=ler&cal=" + encodeURIComponent(cfg.cal), { cache: "no-store" });
    const j = await r.json();
    return j.edicoes || [];
  }
  async function quemSou() {
    if (cfg.script === "local") return "Teste local";
    if (!cfg.script) return null;
    const r = await fetch(cfg.script + "?acao=quem&chave=" + encodeURIComponent(chave), { cache: "no-store" });
    const j = await r.json();
    return j.ok ? j.nome : null;
  }
  async function salvar(item, mudancas, titulo) {
    const pedido = { acao: "salvar", chave, cal: cfg.cal, item: item._id, titulo, mudancas };
    if (cfg.script === "local") {
      const agora = new Date().toISOString();
      const novas = mudancas.map(m => ({ quando: agora, quem, item: item._id, titulo: pedido.titulo, campo: m.campo, antes: m.antes, depois: m.depois }));
      const tudo = (JSON.parse(localStorage.getItem(localKey()) || "[]")).concat(novas);
      localStorage.setItem(localKey(), JSON.stringify(tudo));
      return novas;
    }
    // text/plain evita a checagem extra do navegador (CORS) e o Apps Script lê o corpo normalmente
    const r = await fetch(cfg.script, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(pedido) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.erro || "Não foi possível salvar");
    return j.edicoes;
  }

  // ---------- aplicar edições aos dados ----------
  const campo = k => cfg.campos.find(c => c.k === k);
  function valor(k, v) { const c = campo(k); return c && c.tipo === "bool" ? v === "true" || v === true : v; }
  function texto(k, v) { const c = campo(k); return c && c.tipo === "bool" ? String(!!v) : (v == null ? "" : String(v)); }
  function aplicar(e) {
    let it = cfg.itens.find(x => x._id === e.item);
    if (!it && String(e.item).startsWith("novo-") && cfg.novo) {
      it = Object.assign({ _id: e.item, _novo: true }, cfg.novo);
      cfg.itens.push(it);
    }
    if (!it) return;
    if (e.campo === "obs") it._obs = e.depois;
    else it[e.campo] = valor(e.campo, e.depois);
    it._ed = { quem: e.quem, quando: e.quando };
  }

  // ---------- interface ----------
  const css = `
  .ed-bar{position:fixed;left:16px;bottom:16px;z-index:9999;display:flex;align-items:stretch;background:#111;color:#fff;font:600 14px/1.2 inherit;font-family:inherit;box-shadow:0 2px 0 rgba(0,0,0,.15)}
  .ed-bar span{padding:12px 14px;border-right:1px solid #333}
  .ed-bar span b{color:#FFD21F}
  .ed-bar button{background:none;border:0;color:#fff;font:inherit;padding:12px 14px;cursor:pointer;border-right:1px solid #333}
  .ed-bar button:last-child{border-right:0;color:#aaa}
  .ed-bar button:hover{background:#222}
  .ed-bar .novas{background:#FFD21F;color:#111;padding:1px 7px;margin-left:6px;font-weight:800}
  .ed-fundo{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:10000;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:40px 16px}
  .ed-caixa{background:#fff;color:#111;width:100%;max-width:640px;padding:28px;font-family:inherit;text-align:left}
  .ed-caixa h3{font-size:22px;margin:0 0 4px;line-height:1.2}
  .ed-caixa .ed-sub{color:#555;font-size:14px;margin-bottom:18px}
  .ed-caixa label{display:block;font-size:13px;font-weight:700;margin:14px 0 5px;color:#333}
  .ed-caixa input,.ed-caixa textarea,.ed-caixa select{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px 12px;border:1px solid #bbb;background:#fff;color:#111;border-radius:0}
  .ed-caixa textarea{min-height:90px;resize:vertical}
  .ed-caixa input:focus,.ed-caixa textarea:focus,.ed-caixa select:focus{outline:2px solid #111;border-color:#111}
  .ed-acoes{display:flex;gap:10px;margin-top:22px;align-items:center;flex-wrap:wrap}
  .ed-acoes button{font:inherit;font-weight:700;font-size:15px;padding:12px 20px;cursor:pointer;border:1px solid #111;background:#fff;color:#111;border-radius:0;min-height:44px}
  .ed-acoes .ed-ok{background:#111;color:#fff}
  .ed-acoes .ed-msg{font-size:14px;color:#b42318}
  .ed-log{border-top:2px solid #111;margin-top:8px}
  .ed-log .ed-e{padding:12px 0;border-bottom:1px solid #ddd;font-size:14px}
  .ed-log .ed-e.nova{background:#FFF6CC;padding:12px 10px;margin:0 -10px}
  .ed-log .ed-q{color:#555;font-size:13px}
  .ed-log .ed-t{font-weight:700;margin:2px 0 6px}
  .ed-log .ed-a{color:#8a8a8a;text-decoration:line-through}
  .ed-log .ed-d{color:#111}
  .ed-log .ed-c{display:inline-block;font-size:12px;font-weight:700;background:#eee;padding:1px 6px;margin-right:6px}
  .ed-vazio{color:#555;padding:16px 0}
  .ed-selo{display:block;font-size:12.5px;font-weight:600;color:#7a5b00;background:#FFF6CC;padding:6px 10px;margin-top:10px}
  .ed-btn{font:inherit;font-weight:700;font-size:14px;padding:9px 14px;min-height:40px;cursor:pointer;border:1px solid #111;background:#FFD21F;color:#111;border-radius:0}
  .ed-btn:hover{background:#111;color:#FFD21F}
  .ed-inline{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:13px;font-weight:700;line-height:1.3;padding:7px 9px;border:2px solid #111;border-radius:8px;resize:none;min-height:58px;overflow:hidden;background:#fff;color:#111}
  .ed-inline:focus{outline:none}
  .ed-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111;color:#fff;padding:12px 18px;font-weight:700;z-index:10001}
  @media (max-width:600px){.ed-bar{left:8px;right:8px;bottom:8px;font-size:13px}.ed-bar span,.ed-bar button{padding:10px}}`;

  function toast(t) { const d = document.createElement("div"); d.className = "ed-toast"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }
  const vistoKey = () => "edicao_visto_" + cfg.cal;
  const visto = () => { try { return localStorage.getItem(vistoKey()) || ""; } catch (e) { return ""; } };
  const novasCount = () => log.filter(e => e.quem !== quem && e.quando > visto()).length;

  function barra() {
    let b = document.getElementById("edBar");
    if (!b) { b = document.createElement("div"); b.id = "edBar"; b.className = "ed-bar"; document.body.appendChild(b); }
    const n = novasCount();
    b.innerHTML = `<span>Modo edição: <b>${esc(quem)}</b></span>` +
      (cfg.novo ? `<button id="edNovo">+ Nova data</button>` : "") +
      `<button id="edLog">Edições (${log.length})${n ? `<i class="novas">${n} nova${n > 1 ? "s" : ""}</i>` : ""}</button>` +
      `<button id="edSair" title="Sair do modo edição neste navegador">Sair</button>`;
    b.querySelector("#edLog").onclick = painel;
    b.querySelector("#edSair").onclick = () => { try { localStorage.removeItem(LS); } catch (e) {} location.href = location.pathname; };
    if (cfg.novo) b.querySelector("#edNovo").onclick = () => form(Object.assign({ _id: "novo-" + Date.now(), _novo: true, _naoSalvo: true }, cfg.novo));
  }

  function modal(html) {
    const f = document.createElement("div"); f.className = "ed-fundo";
    f.innerHTML = `<div class="ed-caixa" role="dialog" aria-modal="true">${html}</div>`;
    f.addEventListener("click", e => { if (e.target === f) f.remove(); });
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { f.remove(); document.removeEventListener("keydown", k); } });
    document.body.appendChild(f);
    return f;
  }

  function campoHTML(c, v) {
    const id = "ed_" + c.k;
    if (c.tipo === "longo") return `<label for="${id}">${esc(c.label)}</label><textarea id="${id}">${esc(v)}</textarea>`;
    if (c.tipo === "data") return `<label for="${id}">${esc(c.label)}</label><input id="${id}" type="date" value="${esc(v)}">`;
    if (c.tipo === "opcoes" || c.tipo === "bool")
      return `<label for="${id}">${esc(c.label)}</label><select id="${id}">${c.opcoes.map(o => `<option value="${esc(o[0])}"${String(o[0]) === String(v) ? " selected" : ""}>${esc(o[1])}</option>`).join("")}</select>`;
    return `<label for="${id}">${esc(c.label)}</label><input id="${id}" type="text" value="${esc(v)}">`;
  }

  function form(item) {
    const titulo = item._naoSalvo ? (item.date ? "Sugerir tema para " + fmtData(item.date) : "Nova data") : cfg.tituloDe(item);
    const f = modal(`
      <h3>${esc(titulo)}</h3>
      <div class="ed-sub">${item._naoSalvo ? "Preencha e salve. A data aparece no calendário para todo mundo." : "O que você mudar aqui aparece no calendário para todo mundo e fica registrado nas edições."}</div>
      ${cfg.campos.map(c => campoHTML(c, texto(c.k, item[c.k]))).join("")}
      <label for="ed_obs">Observação para a Fernanda (opcional)</label><textarea id="ed_obs" style="min-height:60px">${esc(item._obs || "")}</textarea>
      <div class="ed-acoes"><button class="ed-ok" id="edSalvar">Salvar</button><button id="edCancelar">Cancelar</button><span class="ed-msg" id="edMsg"></span></div>`);
    f.querySelector("#edCancelar").onclick = () => f.remove();
    f.querySelector("#edSalvar").onclick = async () => {
      const mudancas = [];
      cfg.campos.forEach(c => {
        const antes = item._naoSalvo ? "" : texto(c.k, item[c.k]);
        const depois = f.querySelector("#ed_" + c.k).value.trim();
        if (depois !== antes) mudancas.push({ campo: c.k, rotulo: c.label, antes, depois });
      });
      const obs = f.querySelector("#ed_obs").value.trim();
      if (obs !== (item._obs || "")) mudancas.push({ campo: "obs", rotulo: "Observação", antes: item._obs || "", depois: obs });
      if (!mudancas.length) { f.remove(); return; }
      if (item._naoSalvo && cfg.obrigatorios && cfg.obrigatorios.some(k => !f.querySelector("#ed_" + k).value.trim())) {
        f.querySelector("#edMsg").textContent = "Preencha a data e o título."; return;
      }
      const bt = f.querySelector("#edSalvar"); bt.disabled = true; bt.textContent = "Salvando…";
      try {
        const previa = Object.assign({}, item);
        mudancas.forEach(m => { if (m.campo !== "obs") previa[m.campo] = valor(m.campo, m.depois); });
        const novas = await salvar(item, mudancas, cfg.tituloDe(previa));
        if (item._naoSalvo) { delete item._naoSalvo; if (!cfg.itens.includes(item)) cfg.itens.push(item); }
        novas.forEach(e => { log.push(e); aplicar(e); });
        f.remove(); toast("Salvo"); barra(); cfg.aoMudar();
      } catch (err) {
        bt.disabled = false; bt.textContent = "Salvar";
        f.querySelector("#edMsg").textContent = "Não salvou: " + err.message + ". Tente de novo.";
      }
    };
  }

  function mostra(k, v) {
    const c = campo(k);
    if (c && c.opcoes) { const o = c.opcoes.find(o => String(o[0]) === String(v)); if (o) return o[1]; }
    return fmtData(v);
  }
  // salvar sem abrir janela (edição direto na caixinha)
  async function salvarDireto(item, valores) {
    const mudancas = [];
    Object.keys(valores).forEach(k => {
      const antes = item._naoSalvo ? "" : texto(k, item[k]);
      const depois = String(valores[k] == null ? "" : valores[k]).trim();
      if (depois !== antes) mudancas.push({ campo: k, rotulo: rotulo(k), antes, depois });
    });
    if (!mudancas.length) return false;
    const previa = Object.assign({}, item, valores);
    try {
      const novas = await salvar(item, mudancas, cfg.tituloDe(previa));
      if (item._naoSalvo) { delete item._naoSalvo; if (!cfg.itens.includes(item)) cfg.itens.push(item); }
      novas.forEach(e => { log.push(e); aplicar(e); });
      toast("Salvo"); barra(); cfg.aoMudar();
      return true;
    } catch (err) { toast("Não salvou. Tente de novo."); throw err; }
  }
  // Edição direto na caixinha do dia: Enter salva, Esc cancela, clicar fora salva
  function caixa(cell, valor, dica, trocar, salvar, cor) {
    if (cell.querySelector(".ed-inline")) return;
    const t = document.createElement("textarea");
    t.className = "ed-inline"; t.value = valor; t.placeholder = dica;
    if (cor) Object.assign(t.style, cor);
    if (trocar) trocar.replaceWith(t); else cell.appendChild(t);
    const crescer = () => { t.style.height = "auto"; t.style.height = (t.scrollHeight + 4) + "px"; };
    crescer(); t.addEventListener("input", crescer);
    t.focus(); t.select();
    let feito = false;
    const fim = async ok => {
      if (feito) return; feito = true;
      const txt = t.value.trim();
      if (!ok || !txt || txt === valor) { if (trocar) t.replaceWith(trocar); else t.remove(); return; }
      t.disabled = true; t.value = "Salvando…";
      try { await salvar(txt); } catch (e) { if (trocar) t.replaceWith(trocar); else t.remove(); }
    };
    t.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); fim(true); }
      if (e.key === "Escape") { e.preventDefault(); fim(false); }
    });
    t.addEventListener("blur", () => fim(true));
    t.addEventListener("click", e => e.stopPropagation());
  }

  function rotulo(k) { if (k === "obs") return "Observação"; const c = campo(k); return c ? c.label : k; }
  function painel() {
    const ultimo = visto();
    const itens = log.slice().reverse();
    modal(`
      <h3>Edições</h3>
      <div class="ed-sub">${log.length ? `${log.length} mudança${log.length > 1 ? "s" : ""}. Em amarelo, o que entrou desde a sua última olhada.` : ""}</div>
      <div class="ed-log">${itens.length ? itens.map(e => `
        <div class="ed-e${e.quem !== quem && e.quando > ultimo ? " nova" : ""}">
          <div class="ed-q">${esc(e.quem)} · ${fmtQuando(e.quando)}</div>
          <div class="ed-t">${esc(e.titulo)}</div>
          <div><span class="ed-c">${esc(rotulo(e.campo))}</span>${e.antes ? `<span class="ed-a">${esc(mostra(e.campo, e.antes))}</span> → ` : ""}<span class="ed-d">${esc(mostra(e.campo, e.depois)) || "<i>(apagado)</i>"}</span></div>
        </div>`).join("") : `<div class="ed-vazio">Nenhuma edição ainda.</div>`}</div>
      <div class="ed-acoes"><button class="ed-ok" onclick="this.closest('.ed-fundo').remove()">Fechar</button></div>`);
    try { if (log.length) localStorage.setItem(vistoKey(), log[log.length - 1].quando); } catch (e) {}
    barra();
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ed-id]");
    if (!b || !cfg) return;
    e.preventDefault(); e.stopPropagation();
    const it = cfg.itens.find(x => x._id === b.dataset.edId);
    if (it) form(it);
  }, true);

  return {
    get ativo() { return !!quem; },
    editar(item) { if (quem) form(item); },
    caixa,
    salvarDireto(item, valores) { return salvarDireto(item, valores); },
    criar(dados) { const it = Object.assign({ _id: "novo-" + Date.now(), _novo: true, _naoSalvo: true }, cfg.novo, dados); return salvarDireto(it, Object.assign({}, cfg.novo, dados)); },
    sugerir(dados) { if (quem && cfg.novo) form(Object.assign({ _id: "novo-" + Date.now(), _novo: true, _naoSalvo: true }, cfg.novo, dados)); },
    botao(item, texto) { return quem ? `<button class="ed-btn" data-ed-id="${esc(item._id)}">${esc(texto || "Editar")}</button>` : ""; },
    selo(item) {
      if (!quem || !item._ed) return "";
      return `<span class="ed-selo">Editado por ${esc(item._ed.quem)} em ${fmtQuando(item._ed.quando)}${item._obs ? ` · Obs.: ${esc(item._obs)}` : ""}</span>`;
    },
    // cfg: {cal, script, itens, idDe(item,i), tituloDe(item), campos:[{k,label,tipo,opcoes}], novo, obrigatorios, aoMudar()}
    async init(c) {
      cfg = c;
      cfg.itens.forEach((it, i) => { if (!it._id) it._id = cfg.idDe(it, i); });
      const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
      // 1) liga na hora com o que ficou guardado neste navegador
      const cacheLog = "edicao_cache_" + cfg.cal, cacheQuem = "edicao_quem_" + chave;
      try { log = JSON.parse(localStorage.getItem(cacheLog)) || []; log.forEach(aplicar); } catch (e) { log = []; }
      if (chave) {
        try { quem = localStorage.getItem(cacheQuem); } catch (e) {}
        if (!quem && cfg.script) quem = "…";
        if (quem) barra();
      }
      cfg.aoMudar();
      // 2) confere com a planilha ao mesmo tempo, sem travar a tela
      const [rLog, rQuem] = await Promise.allSettled([ler(), chave ? quemSou() : Promise.resolve(null)]);
      if (rLog.status === "fulfilled") {
        log = rLog.value; log.forEach(aplicar);
        try { localStorage.setItem(cacheLog, JSON.stringify(log)); } catch (e) {}
      } else console.warn("Edições: não foi possível ler a planilha", rLog.reason);
      if (chave && rQuem.status === "fulfilled") {
        quem = rQuem.value;
        if (quem) { try { localStorage.setItem(cacheQuem, quem); } catch (e) {} barra(); }
        else { const b = document.getElementById("edBar"); if (b) b.remove(); toast("Link de edição inválido"); }
      } else if (quem) barra();
      cfg.aoMudar();
    },
  };
})();
