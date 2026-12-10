// TV "A eProtege pelos seus olhos": cenas de álbum de recortes que entram empurrando a anterior.
const $ = i => document.getElementById(i), P = $('palco');
const q = qrcode(0, 'M'); q.addData(ENDERECO); q.make(); $('qr').innerHTML = q.createSvgTag({ scalable: true, margin: 0 });
function escala() { const k = Math.min(innerWidth / 1920, innerHeight / 1080); P.style.transform = `scale(${k}) translate(-50%,-50%)`; }
escala(); addEventListener('resize', escala);
$('tela').onclick = () => { document.documentElement.requestFullscreen?.().catch(() => {}); $('tela').hidden = true; };
document.onfullscreenchange = () => { if (!document.fullscreenElement) $('tela').hidden = false; };
if (new URLSearchParams(location.search).has('sem-aviso')) $('tela').hidden = true;

/* ---------- frases ---------- */
const FRASES = {
  festa: ['que noite boa de viver juntos', 'a gente vai lembrar disso', 'olha esse sorriso!', 'time que celebra junto, cresce junto', 'isso aqui é a eProtege', 'guarda esse momento', 'a melhor parte do ano', 'um brinde a quem faz acontecer', 'que bom ter vocês aqui'],
  ano: ['foi assim que 2026 aconteceu', 'cada dia contou', 'um ano feito por vocês', 'olha o quanto a gente cresceu', 'momentos que fizeram o nosso ano', 'isso merecia ficar guardado', 'valeu cada esforço', 'a gente cuida, junto']
};
const EQUIPE_BASE = ['Nossos 3 pilares têm rosto: o de cada um de vocês.', 'É uma honra ter vocês na nossa equipe.',
  'Inovação começa em quem tem coragem de mudar o jeito de fazer.', 'Do estande ao Outubro Rosa, vocês estavam lá.',
  'Atendimento humanizado se aprende com gente como vocês.', 'A eProtege não é a mesma sem vocês.',
  'Cada senha chamada na recepção teve alguém cuidando de verdade.', 'Vocês deixaram o nosso ano mais leve.',
  'A gente cresce junto: desenvolvimento de pessoas é com vocês.', 'Mais de 25 anos de história, e 2026 teve a cara de vocês.',
  'Quem cuida da segurança dos outros também merece ser cuidado.', 'A eProtege valoriza cada um de vocês.',
  'Por trás de cada exame, tem alguém de vocês fazendo dar certo.', 'Do CEASA ao congresso, vocês levaram a eProtege mais longe.',
  'Cada empresa atendida este ano tem um pouco de cada um aqui.', 'Vocês fizeram dia corrido virar trabalho bem feito.',
  'Obrigado por cada "deixa comigo" deste ano.', 'A gente fala de segurança. Vocês entregam cuidado.',
  'Teve correria, teve prazo, teve vocês segurando junto.', 'O cliente lembra do atendimento. E o atendimento são vocês.',
  'Inovar foi aprender coisa nova toda semana, e vocês toparam.', 'Cada treinamento dado é alguém voltando pra casa bem.',
  'Mais de 750 clínicas na rede, e o coração está aqui dentro.', 'Outubro Rosa mostrou: aqui, o cuidado começa pela gente.',
  'Um ano inteiro de "bom dia" na recepção. Obrigado por isso.', 'Ninguém faz um ano desses sozinho. A gente fez junto.',
  'Vocês são o motivo de o cliente voltar.', 'Cada laudo, cada ligação, cada sorriso contou.',
  '2026 foi grande porque vocês foram maiores.', 'Hoje é dia de comemorar o que vocês construíram.',
  'Crescer junto é isso: um ensinando o outro.', 'Recepção cheia é sinal de confiança em vocês.',
  'Saúde e segurança do trabalho, feitas por gente de verdade.', 'Que 2027 venha com vocês do nosso lado.',
  'Um brinde a quem resolveu o problema que ninguém viu.', 'Técnicos e acolhedores ao mesmo tempo: esses são vocês.',
  'O estande ficou bonito, mas o melhor dele foi o time.', 'Obrigado por cuidar das pessoas como se fossem da família.',
  'Cada foto aqui é um pedaço do nosso ano.', 'A eProtege é feita de gente que se importa.'];
// fotos de equipe (grupo) para a cena "2026"; as fotos da festa também contam
const FOTOS_EQUIPE = [/^fernanda-(29|32|33|35|41)-/];
const deEquipe = f => f.quando !== 'ano' || FOTOS_EQUIPE.some(r => r.test(f.id));
const ADESIVOS = ['estrelas-papel', 'girassois', 'camera', 'globo-disco'];
const ESPECIAL = [{ nome: /fernanda\s+camargo/i, adesivo: 'chao-carneiro' }]; // fotos dela sempre com esse adesivo
const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const pega = (l, s) => l[hash(s) % l.length];
const frase = f => f.frase || f.legenda || pega(FRASES[f.quando === 'ano' ? 'ano' : 'festa'], f.id);

/* ---------- peças ---------- */
function el(tag, cls, css, pai, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; if (pai) pai.append(e); return e; }
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function adesivo(c, nome, x, y, w, r, d, anim = 'pop') {
  const i = el('img', 'abs ' + anim + ' mexe', `left:${x}px;top:${y}px;width:${w}px;--r:${r}deg;animation-delay:${d}s;filter:drop-shadow(0 10px 14px rgba(0,0,0,.45))`, c);
  i.src = 'img/el/' + nome + '.webp'; i.alt = ''; return i;
}
function foto(c, f, x, y, maxW, maxH, r, d, anim = 'chega') {
  const k = Math.min(maxW / f.w, maxH / f.h), w = Math.round(f.w * k), h = Math.round(f.h * k);
  const p = el('div', 'print mexe ' + anim, `left:${x + (maxW - w) / 2 - 18}px;top:${y + (maxH - h) / 2 - 18}px;width:${w + 36}px;height:${h + 36}px;--r:${r}deg;animation-delay:${d}s`, c);
  el('img', '', '', p).src = f.url; return { p, x: x + (maxW - w) / 2, y: y + (maxH - h) / 2, w, h };
}
// texto de giz; sub = rabisco logo abaixo do texto (acompanha o tamanho, nunca passa por cima das letras)
function giz(c, txt, x, y, w, tam, r, d, sub, centro) {
  const linha = sub ? `<svg class="sob" viewBox="0 0 100 100" preserveAspectRatio="none" style="display:block;width:${Math.min(80, 30 + txt.length * 2)}%;height:${tam * .45}px;margin:${tam * .12}px ${centro ? 'auto' : '0'} 0;overflow:visible"><path pathLength="1" style="animation-delay:${d + 1.4}s" d="${RISCOS[sub]}"/></svg>` : '';
  return el('p', 'abs giz escreve some', `left:${x}px;top:${y}px;width:${w}px;font-size:${tam}px;transform:rotate(${r}deg);animation-delay:${d}s${centro ? ';text-align:center' : ''}`, c, esc(txt) + linha);
}
const RISCOS = {
  circulo: 'M18,52 C10,18 85,6 94,40 C102,74 30,96 12,66 C2,48 26,20 64,16',
  seta: 'M6,12 C40,2 72,26 62,58 C56,76 70,88 92,82 M78,70 L92,82 L80,95',
  coracao: 'M50,88 C12,60 4,28 26,18 C40,12 50,26 50,34 C50,26 60,12 74,18 C96,28 88,60 50,88',
  sublinha: 'M2,50 C20,30 35,70 52,48 C68,28 82,66 98,44',
  estrela: 'M50,6 L61,38 L95,38 L68,58 L78,92 L50,72 L22,92 L32,58 L5,38 L39,38 Z',
  moldura: 'M4,8 L96,3 L98,94 L3,97 Z M8,4 L93,9'
};
function risco(c, tipo, x, y, w, h, d, r = 0) {
  const s = el('div', 'some', '', c); s.innerHTML = `<svg class="risco" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${r}deg)" viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" style="animation-delay:${d}s" d="${RISCOS[tipo]}"/></svg>`; return s;
}
function bilhete(c, f, x, y, w, r, d) { // caderno com o nome de quem mandou
  const b = el('div', 'abs pop mexe', `left:${x}px;top:${y}px;width:${w}px;--r:${r}deg;animation-delay:${d}s`, c);
  el('img', '', 'width:100%;display:block;filter:drop-shadow(0 12px 18px rgba(0,0,0,.5))', b).src = 'img/el/caderno.webp';
  const t = el('div', 'abs tinta', `left:22%;top:20%;width:64%;font-size:${w * .15}px;transform:rotate(-1deg)`, b);
  t.innerHTML = (f.nome ? `<span style="font-size:.6em;color:#5a6785">foto de</span><br>${esc(f.nome)} <span class="verm">♥</span><br>` : '<span class="verm">♥</span><br>') +
    `<span style="font-size:.55em;color:#5a6785">${f.quando === 'ano' ? 'um momento de 2026' : '10 . 12 . 2026'}</span>`;
  return b;
}
function extra(c, f, d) { for (const e of ESPECIAL) if (e.nome.test(f.nome || '') && TEM[e.adesivo]) adesivo(c, e.adesivo, 1040, 600, 300, -8, d); }

function luzes(c) { [700, 1180, 1660].forEach((x, i) => { el('img', 'abs cai some', `left:${x}px;top:${i % 2 ? -14 : -26}px;width:520px;animation-delay:${.2 + i * .15}s`, c).src = 'img/el/varal-luzes.webp'; }); }
/* ---------- cenas ---------- */
function cenaDestaque(f, nova) {
  const c = el('div', 'cena'), r = (hash(f.id) % 7) - 3;
  const ft = foto(c, f, 110, 150, 960, 780, r, 0);
  adesivo(c, 'tachinha', ft.x + ft.w / 2 - 40, ft.y - 70, 110, 12, 1.1, 'cai');
  const ad = pega(ADESIVOS, f.id + 'a');
  adesivo(c, ad, ft.x - 110, ft.y + ft.h - 220, 290, -10, 1.3);
  if (nova) giz(c, 'acabou de chegar!', 1180, 60, 640, 74, -4, 1.4, 'sublinha');
  const fr = frase(f);
  giz(c, fr, 1230, nova ? 250 : 150, 600, fr.length > 34 ? 58 : 70, -3, 1.7, 'sublinha');
  risco(c, 'seta', Math.min(ft.x + ft.w + 25, 1100), nova ? 470 : 400, 150, 150, 3.6, 150); // seta encostada na foto
  bilhete(c, f, 1120, 560, 280, 5, 2.0);
  extra(c, f, 2.4);
  return { c, fundo: f.url, dur: nova ? 14 : 11 };
}
function cenaTrio(l) {
  const c = el('div', 'cena'), pos = [[90, 210, 560, 600, -8], [620, 330, 560, 600, 5], [1110, 150, 520, 560, -4]];
  const ps = l.map((f, i) => foto(c, f, ...pos[i], i * .25));
  adesivo(c, 'tachinha', ps[1].x + ps[1].w / 2 - 40, ps[1].y - 70, 100, -10, 1.4, 'cai');
  adesivo(c, 'estrelas-papel', 1520, 60, 260, 8, 1.6);
  giz(c, 'momentos que ficam', 140, 930, 900, 76, -2, 1.8, 'sublinha');
  risco(c, 'coracao', 1680, 400, 130, 120, 3.4, 10);
  return { c, fundo: l[1].url, dur: 11 };
}
function cenaCalendario(f) {
  const c = el('div', 'cena');
  const pr = el('div', 'abs pop mexe', `left:90px;top:150px;width:560px;--r:-4deg;animation-delay:.6s`, c);
  el('img', '', 'width:100%;display:block;filter:drop-shadow(0 14px 22px rgba(0,0,0,.5))', pr).src = 'img/el/prancheta.webp';
  const fl = el('div', 'abs', 'left:15%;top:27%;width:73%;height:72%;background:#eeede8;transform:rotate(-3deg);padding:6% 6% 0;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)', pr);
  const dias = ['', '', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31];
  fl.innerHTML = `<p style="font:400 46px/1 Georgia,serif;letter-spacing:2px;color:#222">Dezembro</p>
    <p style="display:grid;grid-template-columns:repeat(7,1fr);font:14px Georgia,serif;color:#444;margin:14px 0 6px;border-bottom:1px solid #555;padding-bottom:6px">${'DSTQQSS'.split('').map(x => `<span>${x}</span>`).join('')}</p>
    <p style="display:grid;grid-template-columns:repeat(7,1fr);row-gap:12px;font:22px Georgia,serif;color:#222">${dias.map(n => `<span style="position:relative">${n}${n === 10 ? '<svg viewBox="0 0 100 100" style="position:absolute;left:-12px;top:-14px;width:52px;height:52px;overflow:visible"><path d="M18,52 C10,18 85,6 94,40 C102,74 30,96 12,66 C2,48 26,20 64,16" fill="none" stroke="#a3262a" stroke-width="7" stroke-linecap="round"/></svg>' : ''}</span>`).join('')}</p>`;
  const ft = foto(c, f, 720, 140, 760, 740, 3, 0);
  adesivo(c, 'tachinha', ft.x + 30, ft.y - 60, 100, -15, 1.3, 'cai');
  giz(c, '10 . 12 . 2026', 160, 870, 620, 80, -3, 1.6);
  const fr = frase(f);
  giz(c, fr, 1500, 130, 380, fr.length > 28 ? 50 : 60, 4, 2.0, 'sublinha');
  risco(c, 'seta', 1440, 330, 110, 130, 3.2, 120);
  bilhete(c, f, 1580, 360, 230, 6, 2.2);
  extra(c, f, 2.6);
  return { c, fundo: f.url, dur: 11 };
}
let nEquipe = 0, EQUIPE = null;
function cenaEquipe(l) {
  const c = el('div', 'cena');
  luzes(c);
  adesivo(c, 'ano-2026', 610, 330, 700, -3, .6);
  if (!EQUIPE) EQUIPE = embaralha(EQUIPE_BASE); // ordem diferente a cada vez que a TV abre, sem repetir até passar todas
  const msg = EQUIPE[nEquipe++ % EQUIPE.length];
  giz(c, msg, 100, 600, 1720, msg.length > 50 ? 66 : msg.length > 42 ? 74 : 86, -2, 1.2, 'sublinha', true);
  adesivo(c, 'globo-disco', 70, 700, 330, -8, 1.0);
  adesivo(c, 'girassois', 1180, 760, 280, 10, 1.4);
  risco(c, 'estrela', 1500, 250, 90, 90, 2.4);
  risco(c, 'estrela', 260, 330, 70, 70, 2.6);
  l.slice(0, 2).forEach((f, i) => foto(c, f, [150, 1480][i], [240, 250][i], 280, 280, [-9, 7][i], .4 + i * .2));
  return { c, fundo: (l[2] || l[0] || {}).url || '', dur: 9 }; // fundo é uma 3ª foto, diferente das duas
}

/* ---------- dados e roteiro ---------- */
const TEM = {}; // adesivos especiais que existem
ESPECIAL.forEach(e => { const i = new Image(); i.onload = () => TEM[e.adesivo] = true; i.src = 'img/el/' + e.adesivo + '.webp'; });
let fotos = [], conhecidas = new Set(), novas = [], fila = [], primeira = true, passo = 0;
async function buscar() {
  try {
    const r = await api.get({ acao: 'lista' }); if (!r.ok) return;
    fotos = r.fotos; const ids = new Set(fotos.map(f => f.id));
    let chegou = false;
    for (const f of fotos) if (!conhecidas.has(f.id)) { conhecidas.add(f.id); if (!primeira) { novas.push(f); chegadas.add(f.id); chegou = true; } }
    novas = novas.filter(f => ids.has(f.id)); fila = fila.filter(f => ids.has(f.id)); primeira = false;
    $('conta').textContent = fotos.length ? fotos.length + (fotos.length === 1 ? ' momento guardado' : ' momentos guardados') : 'seja o primeiro!';
    if (!rodando) rodar();
    else if (chegou && !cenaNova) { clearTimeout(timer); timer = setTimeout(rodar, 1200); } // foto nova entra logo
  } catch {}
}
async function preparar(f) { // baixa a foto e descobre o formato
  const url = await Promise.race([fotoUrl(f.id), new Promise(r => setTimeout(r, 20000))]); if (!url) return null;
  const im = new Image(); im.src = url;
  await Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
  return { ...f, url, w: im.naturalWidth || 4, h: im.naturalHeight || 3 };
}
const embaralha = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function montarFila() { // alterna uma das mais recentes com uma das mais antigas
  const ord = fotos.slice().sort((a, b) => b.t - a.t), m = Math.ceil(ord.length / 2);
  const rec = embaralha(ord.slice(0, m)), ant = embaralha(ord.slice(m)), l = [];
  while (rec.length || ant.length) { if (rec.length) l.push(rec.shift()); if (ant.length) l.push(ant.shift()); }
  if (l.length > 1 && l[0].id === ultima) l.push(l.shift()); // não repete a que acabou de passar
  return l;
}
let ultima = null, ultimaNova = false;
function proxima() {
  let f;
  if (novas.length && !ultimaNova) { f = novas.shift(); fila = fila.filter(x => x.id !== f.id); } // nova entra, mas intercalada com antigas
  else { if (!fila.length) fila = montarFila(); f = fila.shift(); }
  ultimaNova = !!f && chegadas.has(f.id); ultima = f && f.id; return f;
}
let rodando = false, fundoAtual = 1, timer, cenaNova = false;
const chegadas = new Set(); // fotos que chegaram com a TV ligada ("acabou de chegar")
const SOZINHA = [/^fernanda-40-/]; // fotos que passam só sozinhas (nunca no trio nem na cena da equipe)
const junta = f => !SOZINHA.some(r => r.test(f.id));
async function rodar() {
  if (!fotos.length) { rodando = false; vazio(); return; }
  rodando = true; clearTimeout(timer);
  let cena;
  try {
    passo++;
    if (passo % 6 === 0 && fotos.filter(junta).length >= 2) { // cena 2026 depois de 5 fotos
      const eq = fotos.filter(f => junta(f) && deEquipe(f)), base = eq.length >= 2 ? eq : fotos.filter(junta);
      const l = (await Promise.all(embaralha(base).slice(0, 3).map(preparar))).filter(Boolean);
      cena = cenaEquipe(l);
    } else {
      const f = proxima(), nova = !!f && chegadas.delete(f.id);
      const p = f && await preparar(f);
      if (!p) { timer = setTimeout(rodar, 1500); return; }
      const tipo = passo % 12; // em 12 cenas: 1 trio, 1 calendário, 2 da equipe, o resto foto única
      if (nova) cena = cenaDestaque(p, true);
      else if (tipo === 3 && junta(p) && fotos.filter(junta).length >= 3) {
        const outros = (await Promise.all(fotos.filter(x => x.id !== p.id && junta(x)).sort(() => Math.random() - .5).slice(0, 2).map(preparar))).filter(Boolean);
        cena = outros.length === 2 ? cenaTrio([outros[0], p, outros[1]]) : cenaDestaque(p, false);
      } else if (tipo === 9 && p.quando !== 'ano') cena = cenaCalendario(p);
      else cena = cenaDestaque(p, false);
      cena.nova = nova;
    }
  } catch { timer = setTimeout(rodar, 2000); return; }
  cenaNova = !!cena.nova;
  trocar(cena);
  timer = setTimeout(rodar, cena.dur * 1000);
}
function trocar(cena) {
  const velhas = [...$('cenas').children];
  velhas.forEach(v => { v.classList.add('sai'); setTimeout(() => v.remove(), 1300); });
  setTimeout(() => $('cenas').append(cena.c), velhas.length ? 250 : 0);
  const de = $('f' + fundoAtual), para = $('f' + (fundoAtual = fundoAtual === 1 ? 2 : 1));
  if (cena.fundo) { para.style.backgroundImage = `url("${cena.fundo}")`; para.classList.add('on'); de.classList.remove('on'); }
  else { de.classList.remove('on'); para.classList.remove('on'); }
}
function vazio() {
  if ($('cenas').querySelector('.vazio')) return;
  const c = el('div', 'cena vazio');
  luzes(c);
  adesivo(c, 'ano-2026', 640, 170, 640, -3, .5);
  giz(c, 'Como foi o seu 2026 com a gente?', 160, 470, 1600, 92, -2, 1, 'sublinha', true);
  giz(c, 'mande uma foto da festa ou de um momento do ano', 260, 700, 1400, 52, -1, 2, null, true);
  adesivo(c, 'camera', 120, 760, 340, -10, 1.4);
  adesivo(c, 'estrelas-papel', 1180, 770, 190, 6, 1.6);
  trocar({ c, fundo: '' });
}
buscar(); setInterval(buscar, 5000);
