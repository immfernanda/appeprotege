// Endereço do App da Web (o mesmo dos patinhos). Em localhost com ?teste fica em modo de teste (fotos só neste navegador).
const API = location.hostname === 'localhost' && new URLSearchParams(location.search).has('teste') ? '' :
  'https://script.google.com/macros/s/AKfycbyPhb4B-9DKAuAdiET2tPygirlW3O6PWXdwmcJL3ACcRqaec2q28Qakg4AFLIiP8JIB/exec';
const ENDERECO = 'https://immfernanda.github.io/appeprotege/album/';

// modo de teste: guarda as fotos no navegador (dá para abrir celular e telão em duas abas)
const teste = {
  lista() { try { return JSON.parse(localStorage.getItem('album-teste')) || []; } catch { return []; } },
  async post(d) {
    await new Promise(r => setTimeout(r, 900));
    const l = this.lista();
    if (!l.some(x => x.id === d.id)) l.push({ id: d.id, nome: d.nome, legenda: d.legenda, quando: d.quando, t: Date.now(), b64: d.foto, mini: d.mini });
    try { localStorage.setItem('album-teste', JSON.stringify(l)); } catch { return { ok: false, erro: 'servidor' }; }
    return { ok: true };
  },
  async get(q) {
    const l = this.lista();
    if (q.acao === 'foto') { const f = l.find(x => x.id === q.id); return f ? { ok: true, b64: q.tipo === 'mini' && f.mini || f.b64 } : { ok: false }; }
    return { ok: true, fotos: l.map(({ b64, mini, ...x }) => x) };
  }
};
// ?demo (só no computador): 6 fotos de exemplo; a última "chega" 25s depois, para ver o "acabou de chegar"
const DEMO = !API && new URLSearchParams(location.search).has('demo') ? (() => {
  const t0 = Date.now(), base = [
    ['f6', 'Carol', 'Primeira turma de empilhadeira', 'ano'], ['f5', 'Juliana', 'Visita técnica no estoque', 'ano'],
    ['f4', 'Wagner', 'Exames do time em dia', 'ano'], ['f3', 'Fernanda Camargo', 'Treinamento de proteção auditiva', 'ano'],
    ['f2', 'Amauri', '', 'festa'], ['f1', 'Brenda', 'Inauguração da recepção nova', 'ano']];
  return { lista: () => base.filter((x, i) => i < 5 || Date.now() - t0 > 25000).map(([id, nome, legenda, quando], i) => ({ id, nome, legenda, quando, t: t0 + i })) };
})() : null;
const api = {
  get: async q => DEMO && q.acao === 'lista' ? { ok: true, fotos: DEMO.lista() } : API ? (await fetch(API + '?' + new URLSearchParams({ app: 'album', ...q }))).json() : teste.get(q),
  post: async d => API ? (await fetch(API, { method: 'POST', body: JSON.stringify({ app: 'album', ...d }) })).json() : teste.post(d)
};
// foto do álbum como endereço de imagem (guarda na memória para não baixar duas vezes)
const fotoMemo = new Map();
// miniaturas: pedidas juntas numa chamada só e guardadas no celular para a próxima visita
let filaMini = [], timerMini = null;
function pedirMini(id) {
  try { const s = localStorage.getItem('mini:' + id); if (s) return Promise.resolve(s); } catch {}
  return new Promise(res => { filaMini.push({ id, res }); clearTimeout(timerMini); timerMini = setTimeout(soltarMinis, 40); });
}
async function soltarMinis() {
  const lote = filaMini; filaMini = [];
  for (let i = 0; i < lote.length; i += 25) { // de 25 em 25, em paralelo
    const parte = lote.slice(i, i + 25);
    api.get({ acao: 'minis', ids: parte.map(x => x.id).join(',') }).then(r => {
      parte.forEach(x => { const b = r && r.ok && r.minis && r.minis[x.id]; if (b) { try { localStorage.setItem('mini:' + x.id, b); } catch {} } x.res(b || null); });
    }).catch(() => parte.forEach(x => x.res(null)));
  }
}
function fotoUrl(id, tipo) {
  const k = id + (tipo || '');
  if (fotoMemo.has(k)) return fotoMemo.get(k);
  if (DEMO) return Promise.resolve('_teste/' + id + '.jpg');
  const umaSo = () => api.get({ acao: 'foto', id, ...(tipo ? { tipo } : {}) }).then(r => { if (!r.ok) throw 0; return r.b64; });
  const p = (tipo === 'mini' ? pedirMini(id).then(b => b || umaSo()) : umaSo())
    .then(b64 => URL.createObjectURL(new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], { type: 'image/jpeg' })))
    .catch(() => { fotoMemo.delete(k); return null; });
  fotoMemo.set(k, p); return p;
}
