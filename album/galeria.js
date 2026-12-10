// Celular: "ver todos os momentos" — grade de miniaturas; toque abre a foto inteira.
(() => {
  const g = id => document.getElementById(id), esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  async function abrir() {
    g('galeria-tela').hidden = false; document.body.style.overflow = 'hidden';
    g('grade').innerHTML = '<p class="giz" style="grid-column:1/-1;font-size:22px">carregando…</p>';
    let fotos = [];
    try { const r = await api.get({ acao: 'lista' }); if (r.ok) fotos = r.fotos.slice().reverse(); } catch {}
    if (!fotos.length) { g('grade').innerHTML = '<p class="giz" style="grid-column:1/-1;font-size:24px">ainda não tem foto. manda a primeira!</p>'; return; }
    g('grade').innerHTML = '';
    for (const f of fotos) {
      const b = document.createElement('button'); b.type = 'button';
      b.innerHTML = `<div class="ft"></div><span>${esc(f.legenda || (f.nome ? 'foto de ' + f.nome : ''))}</span>`;
      fotoUrl(f.id, 'mini').then(u => { if (u) b.firstChild.style.backgroundImage = `url("${u}")`; });
      b.onclick = () => ver(f); g('grade').append(b);
    }
  }
  async function ver(f) {
    g('zoom').hidden = false; g('zimg').removeAttribute('src');
    g('ztxt').innerHTML = esc(f.legenda || '') + `<small>${f.nome ? 'foto de ' + esc(f.nome) + ' · ' : ''}${f.quando === 'ano' ? 'momento de 2026' : 'na confraternização'}</small>`;
    const mini = await fotoUrl(f.id, 'mini'); if (mini && !g('zimg').src) g('zimg').src = mini;
    const u = await fotoUrl(f.id); if (u) g('zimg').src = u;
  }
  g('vertodos').onclick = abrir;
  g('fechar-gal').onclick = () => { g('galeria-tela').hidden = true; document.body.style.overflow = ''; };
  g('fechar-zoom').onclick = () => { g('zoom').hidden = true; };
  g('zoom').onclick = e => { if (e.target === g('zoom')) g('zoom').hidden = true; };
})();
