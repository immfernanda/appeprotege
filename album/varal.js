// Varal: um fio caído entre as pontas e polaroids presas por pregadores, balançando.
// montarVaral(el, fotos, {qtd, y, curva}) — fotos = [{id, url?}] mais nova primeiro; espaços vazios viram polaroid em branco.
function montarVaral(el, fotos, o = {}) {
  const qtd = o.qtd || 5, y = o.y ?? 18, curva = o.curva ?? 26, novo = o.novo;
  const W = el.clientWidth || 360;
  const alt = x => y + curva * 4 * (x / W) * (1 - x / W);
  if (!el.querySelector('svg.fio')) {
    el.insertAdjacentHTML('afterbegin', '<svg class="fio" preserveAspectRatio="none"><path fill="none" stroke="#D8C39A" stroke-width="1.6"/></svg>');
  }
  const svg = el.querySelector('svg.fio');
  svg.setAttribute('viewBox', `0 0 ${W} ${el.clientHeight || 150}`);
  svg.querySelector('path').setAttribute('d', `M-10 ${alt(-10)} Q ${W / 2} ${y + curva * 2} ${W + 10} ${alt(W + 10)}`);
  el.querySelectorAll('.item').forEach(i => i.remove());
  for (let i = 0; i < qtd; i++) {
    const f = fotos[i], x = W * (i + .5) / qtd, s = (i * 7919) % 13; // variação fixa por posição
    const it = document.createElement('div'); it.className = 'item' + (f && f.id === novo ? ' chegou' : '');
    it.style.left = x + 'px'; it.style.top = alt(x) + 'px';
    it.style.setProperty('--t', (4 + s % 4 * .6) + 's'); it.style.setProperty('--d', (-s * .4) + 's'); it.style.setProperty('--a', (1.2 + s % 3 * .5) + 'deg');
    const p = document.createElement('div'); p.className = 'pol'; p.style.setProperty('--r', ((s % 5) - 2) * 1.6 + 'deg');
    const ft = document.createElement('span'); ft.className = 'ft vazio';
    p.append(ft); it.append(Object.assign(document.createElement('i'), { className: 'pre' }), p); el.append(it);
    it.style.marginLeft = -(o.largura || 68) / 2 + 'px';
    if (f) (f.url ? Promise.resolve(f.url) : fotoUrl(f.id, 'mini')).then(u => { if (u) { ft.style.backgroundImage = `url("${u}")`; ft.classList.remove('vazio'); } });
  }
}
