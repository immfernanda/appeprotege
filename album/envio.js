const $ = i => document.getElementById(i);
const guarda = (k, v) => { try { if (v !== undefined) localStorage.setItem(k, v); return localStorage.getItem(k) || ''; } catch { return ''; } };
let escolhidas = [], fila = [], falhas = [], rodando = false, enviadas = +guarda('album-total') || 0;
let doServidor = [], minhas = []; // varal: fotos da festa + as que acabei de mandar

/* ---------- varal do topo ---------- */
let ultimoNovo = null;
function desenharVaral(novo) {
  const ids = new Set(doServidor.map(f => f.id));
  const lista = [...minhas.filter(m => !ids.has(m.id)), ...doServidor.slice().reverse().map(f => minhas.find(m => m.id === f.id) || f)];
  if (novo) ultimoNovo = novo;
  montarVaral($('varal'), lista, { qtd: innerWidth > 520 ? 7 : 5, y: 16, curva: 22, novo: ultimoNovo });
}
async function buscarVaral() {
  if (document.hidden) return;
  try { const r = await api.get({ acao: 'lista' }); if (r.ok) { const a = doServidor.map(f => f.id).join(); doServidor = r.fotos; if (a !== doServidor.map(f => f.id).join()) desenharVaral(); } } catch {}
}
desenharVaral(); buscarVaral(); setInterval(buscarVaral, 15000);
let larg = innerWidth; addEventListener('resize', () => { if (innerWidth !== larg) { larg = innerWidth; desenharVaral(); } });

/* ---------- polaroid grande ---------- */
let quando = 'festa';
const ICAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.8"/></svg>';
const IGAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16"/><path d="m3 17 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/></svg>';
for (const id of ['camera', 'galeria']) $(id).onchange = e => {
  const novas = [...e.target.files].filter(f => f.type.startsWith('image/') || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name));
  e.target.value = '';
  if (novas.length) { escolhidas = novas.slice(0, 20); quando = id === 'camera' ? 'festa' : 'ano'; pronto(); }
};

function vazio() {
  escolhidas = [];
  document.querySelectorAll('.grande.atras').forEach(x => x.remove());
  const g = $('grande'); g.className = 'grande';
  const j = $('janela'); j.className = 'janela'; j.onclick = null;
  j.innerHTML = `<button class="opc cam" id="oCam" type="button">${ICAM}<b>Tirar foto agora</b><small>da confraternização</small></button>
    <button class="opc gal" id="oGal" type="button">${IGAL}<b>Escolher da galeria</b><small>momentos marcantes do ano</small></button>`;
  $('oCam').onclick = () => $('camera').click();
  $('oGal').onclick = () => $('galeria').click();
  $('moldura').innerHTML = '<span class="vazia">Depois você conta aqui que momento foi esse.</span>';
  $('acoes').innerHTML = '';
}

function marcar(q) {
  quando = q;
  document.querySelectorAll('.momento button').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === q));
  $('leg').placeholder = q === 'ano' ? 'Que momento foi esse?' : 'Escreva uma legenda…';
}

async function pronto() {
  const n = escolhidas.length, url = URL.createObjectURL(escolhidas[0]);
  document.querySelectorAll('.grande.atras').forEach(x => x.remove());
  for (let i = 0; i < Math.min(n - 1, 2); i++) { const a = document.createElement('div'); a.className = 'grande atras' + (i ? ' atras2' : ''); $('palco').prepend(a); }
  const j = $('janela'); j.className = 'janela foto';
  j.innerHTML = `<img alt="Foto escolhida" src="${url}">` + (n > 1 ? `<span class="mais">${n} fotos</span>` : '');
  j.onclick = () => $(quando === 'festa' ? 'camera' : 'galeria').click();
  $('moldura').innerHTML = `<input class="leg" id="leg" maxlength="80" enterkeyhint="done">
    <input class="quem" id="quem" maxlength="30" placeholder="Foto de: seu nome" autocomplete="given-name">`;
  $('quem').value = guarda('album-nome') ? 'Foto de ' + guarda('album-nome') : '';
  $('quem').onblur = () => { const v = nome(); $('quem').value = v ? 'Foto de ' + v : ''; guarda('album-nome', v); };
  $('acoes').innerHTML = `<div class="momento" role="group" aria-label="Que momento é esse?"><p>Que momento é esse?</p>
      <button type="button" data-q="festa">Hoje, na festa</button><button type="button" data-q="ano">Durante o ano</button></div>
    <button class="btn ouro" id="bVai" type="button">Pendurar no varal${n > 1 ? ' (' + n + ')' : ''}</button>
    <div class="lado"><button class="btn fantasma" id="bTroca" type="button">Trocar</button><button class="btn fantasma" id="bSai" type="button">Cancelar</button></div>`;
  document.querySelectorAll('.momento button').forEach(b => b.onclick = () => marcar(b.dataset.q));
  marcar(quando);
  $('bVai').onclick = pendurar; $('bSai').onclick = vazio;
  $('bTroca').onclick = () => $(quando === 'festa' ? 'camera' : 'galeria').click();
}
const nome = () => ($('quem')?.value || '').replace(/^\s*foto\s+de:?\s*/i, '').trim().slice(0, 30);

function pendurar() {
  const legenda = $('leg').value.trim(), quem = nome();
  guarda('album-nome', quem);
  for (const arquivo of escolhidas) fila.push({ arquivo, legenda, nome: quem, quando, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8) });
  const g = $('grande'); g.classList.add('subindo');
  document.querySelectorAll('.grande.atras').forEach(x => x.classList.add('subindo'));
  escolhidas = [];
  setTimeout(() => { vazio(); g.style.transition = 'none'; g.style.transform = 'rotate(-1.5deg) translateY(30px)'; g.style.opacity = '0';
    requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = ''; g.style.transform = ''; g.style.opacity = ''; })); }, 900);
  status(); proxima();
}

/* ---------- envio em segundo plano ---------- */
async function proxima() {
  if (rodando) return;
  const t = fila.shift(); if (!t) return;
  rodando = true; status();
  try {
    if (!t.foto) {
      const url = URL.createObjectURL(t.arquivo), im = await carregar(url);
      t.foto = reduzir(im, 1600, .82); t.mini = reduzir(im, 360, .72); URL.revokeObjectURL(url);
    }
    let r;
    for (let i = 0; i < 3; i++) { // a internet do salão pode oscilar: tenta de novo sozinho
      try { r = await api.post({ id: t.id, nome: t.nome, legenda: t.legenda, quando: t.quando, foto: t.foto.split(',')[1], mini: t.mini.split(',')[1] }); if (r.ok || r.erro !== 'servidor') break; }
      catch { r = { ok: false, erro: 'rede' }; }
      await new Promise(ok => setTimeout(ok, 1500 * (i + 1)));
    }
    if (r.ok) {
      enviadas++; guarda('album-total', enviadas);
      minhas.unshift({ id: t.id, url: t.mini }); desenharVaral(t.id);
      avisar(fila.length ? 'Pendurada! Mandando a próxima…' : 'Pendurada! Já vai pra TV ✓');
    } else if (r.erro === 'fim') { avisar('O álbum da festa já fechou'); fila = []; }
    else falhas.push(t);
  } catch { avisar('Essa foto não abriu. Tenta outra?'); }
  rodando = false; status(); proxima();
}
function tentarDeNovo() { fila.push(...falhas); falhas = []; status(); proxima(); }
function status() {
  const n = fila.length + (rodando ? 1 : 0), el = $('status');
  if (n) el.innerHTML = `Enviando <b>${n} foto${n > 1 ? 's' : ''}</b>… pode tirar outra, só não feche esta página.`;
  else if (falhas.length) { el.innerHTML = `${falhas.length > 1 ? falhas.length + ' fotos não foram' : '1 foto não foi'} (internet fraca). <button type="button">Tentar de novo</button>`; el.querySelector('button').onclick = tentarDeNovo; }
  else el.innerHTML = enviadas ? `Você já pendurou <b>${enviadas} foto${enviadas > 1 ? 's' : ''}</b>. Manda mais!` : '';
}
let tAviso;
function avisar(t) { clearTimeout(tAviso); $('aviso').textContent = t; $('aviso').classList.add('on'); tAviso = setTimeout(() => $('aviso').classList.remove('on'), 2600); }
function carregar(url) { return new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = url; }); }
function reduzir(img, lado, q) {
  const e = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * e); c.height = Math.round(img.naturalHeight * e);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q);
}
vazio(); status();
