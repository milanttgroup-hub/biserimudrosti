// Početna: niska bisera sa mislima, i pretraga.
{
  const $ = s => document.querySelector(s);
  const M = window.MISLI, strand = $('.strand'), say = $('.say');
  if (M && strand && say) {
    const pearls = [...strand.querySelectorAll('a')], quote = say.querySelector('blockquote'), by = say.querySelector('p a');
    // [tekst, autor, adresa]
    const show = (m, pearl) => {
      quote.textContent = m[0];
      quote.className = m[0].length > 190 ? 'long' : m[0].length > 95 ? 'mid' : '';
      by.textContent = m[1]; by.href = m[2];
      pearls.forEach(p => p.toggleAttribute('aria-current', p === pearl));
      if (pearl) pearl.setAttribute('aria-current', 'true');
    };
    const put = (pearl, m) => { pearl.misao = m; pearl.href = m[2]; pearl.firstElementChild.textContent = m[1] + ': ' + m[0]; };
    // Svaki dan druga niska; korak je uzajamno prost sa brojem misli, pa se sve smenjuju.
    const now = new Date(), day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
    pearls.forEach((p, i) => {
      put(p, M[(day * 7 + i) * 101 % M.length]);
      p.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); show(p.misao, p); });
    });
    const mid = pearls[pearls.length >> 1];
    show(mid.misao, mid);
    const btn = $('[data-izvuci]');
    btn.hidden = false;
    btn.addEventListener('click', () => {
      const seen = pearls.filter(p => p.offsetWidth), p = seen[Math.floor(Math.random() * seen.length)];
      put(p, M[Math.floor(Math.random() * M.length)]);
      show(p.misao, p);
    });
  }
  const form = $('[data-find]');
  if (form) {
    const plain = s => s.toLowerCase().replace(/đ/g, 'dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/dj/g, 'd');
    const input = form.querySelector('input'), info = $('[data-info]'), out = $('[data-out]');
    const all = (window.PRETRAGA || []).map(r => ({ r, t: plain(r[0]), x: plain(r[0] + ' ' + r[2]) }));
    const run = () => {
      const words = plain(input.value).split(/\s+/).filter(Boolean);
      out.textContent = '';
      if (!words.length) { info.textContent = 'Upiši ime ili pojam, na primer: Tesla, sreća, ljubav.'; return; }
      const hits = all.filter(h => words.every(w => h.x.includes(w)));
      const inTitle = h => words.every(w => h.t.includes(w)) ? 0 : 1;
      hits.sort((a, b) => inTitle(a) - inTitle(b));
      info.textContent = 'Pronađeno tekstova: ' + hits.length + (hits.length > 60 ? ' (prikazano prvih 60)' : '');
      hits.slice(0, 60).forEach(({ r }) => {
        const s = document.createElement('section'), h = document.createElement('h2'), a = document.createElement('a'), p = document.createElement('p');
        a.href = r[1]; a.textContent = r[0]; p.textContent = r[2].length > 180 ? r[2].slice(0, 180) + '…' : r[2];
        h.append(a); s.append(h, p); out.append(s);
      });
    };
    form.addEventListener('submit', e => { e.preventDefault(); run(); });
    input.addEventListener('input', run);
    input.value = new URLSearchParams(location.search).get('q') || '';
    run();
  }
}
