/* Fashion Ivy site search. No build step: it reads the home page to find
   posts, then reads each post (title, description, looks, products, text)
   and the shop page. New posts are searchable as soon as they're on the home page. */
{
  const root = document.querySelector('script[src*="search.js"]').src.replace(/assets\/search\.js.*$/, '');
  const form = document.getElementById('search-page-form');
  const input = document.getElementById('search-page-q');
  const out = document.getElementById('search-results');
  const status = document.getElementById('search-status');
  const parse = h => new DOMParser().parseFromString(h, 'text/html');
  const get = u => fetch(root + u).then(r => r.ok ? r.text() : '').catch(() => '');
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const txt = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';

  let indexPromise;
  function buildIndex() {
    if (indexPromise) return indexPromise;
    indexPromise = (async () => {
      const items = [];
      const home = parse(await get('index.html'));
      const links = [...new Set([...home.querySelectorAll('a[href^="posts/"]')].map(a => a.getAttribute('href').split('#')[0]))];
      const cards = {};
      home.querySelectorAll('.card a[href^="posts/"]').forEach(a => {
        cards[a.getAttribute('href').split('#')[0]] = { img: a.querySelector('img')?.getAttribute('src'), cat: txt(a.querySelector('.eyebrow')) };
      });
      await Promise.all(links.map(async href => {
        const d = parse(await get(href));
        const title = txt(d.querySelector('article h1')) || txt(d.querySelector('title'));
        const desc = d.querySelector('meta[name=description]')?.content || '';
        const c = cards[href] || {};
        items.push({ type: 'Post', url: href, title, desc, cat: c.cat || txt(d.querySelector('article .eyebrow')), img: c.img,
          body: txt(d.querySelector('article')), w: 3 });
        d.querySelectorAll('section.look[id]').forEach(s => {
          items.push({ type: 'Look', url: href + '#' + s.id, title: txt(s.querySelector('h2')), desc: 'In: ' + title,
            cat: txt(s.querySelector('.look-num')), body: [...s.querySelectorAll('p,li,.pick-text')].map(txt).join(' ') || txt(s), w: 2 });
        });
      }));
      const shop = parse(await get('shop.html'));
      shop.querySelectorAll('section.shop-group:not(#top-picks) li.pick').forEach(li => {
        const a = li.querySelector('a.btn'), href = a && a.getAttribute('href');
        if (!href || href === '#') return;
        const sec = li.closest('section');
        items.push({ type: 'Shop', url: href, ext: true, title: txt(li.querySelector('.pick-text strong')), desc: txt(li.querySelector('.pick-text span')),
          cat: txt(sec && sec.querySelector('h2')), img: li.querySelector('img')?.getAttribute('src'), body: txt(li), w: 1 });
      });
      items.forEach(i => { i.t = norm(i.title); i.all = norm([i.title, i.desc, i.cat, i.body].join(' ')); });
      return items;
    })();
    return indexPromise;
  }

  function snippet(body, words) {
    const b = norm(body); let at = -1;
    for (const w of words) { at = b.indexOf(w); if (at >= 0) break; }
    if (at < 0) return '';
    const s = Math.max(0, at - 70);
    return (s ? '…' : '') + body.slice(s, at + 130).trim() + '…';
  }

  async function run(q) {
    out.textContent = '';
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) { status.textContent = 'Type a word like "velvet", "party" or "black dress".'; return; }
    status.textContent = 'Searching…';
    const items = await buildIndex();
    const hits = items.map(i => {
      if (!words.every(w => i.all.includes(w))) return null;
      let score = i.w; words.forEach(w => { if (i.t.includes(w)) score += 5; });
      return { i, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 30);
    status.textContent = hits.length ? `${hits.length} result${hits.length > 1 ? 's' : ''} for "${q}"` : `Nothing found for "${q}". Try a simpler word, like "dress" or "holiday".`;
    for (const { i } of hits) {
      const a = document.createElement('a'); a.className = 'result'; a.href = i.ext ? i.url : root + i.url;
      if (i.ext) { a.target = '_blank'; a.rel = 'sponsored nofollow noopener'; }
      if (i.img) { const im = document.createElement('img'); im.src = i.img; im.alt = ''; im.loading = 'lazy'; a.append(im); }
      const box = document.createElement('div');
      const tag = document.createElement('div'); tag.className = 'eyebrow'; tag.textContent = i.type + (i.cat ? ' · ' + i.cat : '');
      const h = document.createElement('h3'); h.textContent = i.title;
      const p = document.createElement('p'); p.textContent = i.type === 'Post' ? (i.desc || snippet(i.body, words)) : (snippet(i.body, words) || i.desc);
      box.append(tag, h, p); a.append(box); out.append(a);
    }
  }

  if (form) {
    const q = new URLSearchParams(location.search).get('q') || '';
    input.value = q; run(q);
    form.addEventListener('submit', e => {
      e.preventDefault(); const v = input.value.trim();
      history.replaceState(null, '', '?q=' + encodeURIComponent(v)); run(v);
    });
  }
}
