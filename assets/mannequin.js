/* "Try it on" mannequin: dresses a store mannequin in looks from the post.
   Product cards are copied from the post's own li.pick cards (matched by ASIN), so links and photos never drift apart.
   To add a look: put layer-bottom.webp in assets/img/mannequin/, add a line to LOOKS, and add
   <a class="mq-try" href="#try-on" data-look="key" hidden>...</a> under that outfit. */
{
  const root = document.getElementById('try-on');
  const DIR = '../assets/img/mannequin/';
  const BOTTOMS = {
    indigo: { label: 'Dark jeans, slingbacks', items: ['B06Y4L9PKN', 'B0DLB2Q54Z'] },
    satin: { label: 'Satin skirt, loafers', items: ['B0BDQVF27Q', 'B0CB5YJ8Z4'] },
    black: { label: 'Black jeans, boots', items: ['B07PHH9TL3', 'B0DY2RJTSP'] }
  };
  const LOOKS = {
    trench: { name: 'Trench and denim', post: 'trench-denim', items: ['B018B6YI8O', 'B0775B4YV5'], bottoms: ['indigo', 'satin', 'black'] },
    moto: { name: 'Moto and satin', post: 'moto-satin', items: ['B0BZVCRK91', 'B0DDX7S4TV'], bottoms: ['satin'] },
    utility: { name: 'Utility and all black', post: 'utility-black', items: ['B09C3MMW8W', 'B0BZH811HN'], bottoms: ['black'] }
  };
  if (root) {
    const $ = s => root.querySelector(s);
    const stage = $('.mq-stage'), clear = $('.mq-clear'), looks = $('.mq-looks'), swap = $('.mq-swap'), chips = $('.mq-chips'), shop = $('.mq-shop'), list = $('.mq-shop ul'), notes = $('.mq-notes');
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let look = null, bottom = null, turn = 0;
    const src = (l, b) => DIR + l + '-' + b + '.webp?v=1';
    looks.innerHTML = Object.entries(LOOKS).map(([k, l]) => `<button type="button" data-look="${k}"><img src="${src(k, l.bottoms[0])}" width="400" height="1060" loading="lazy" alt=""><b>${l.name}</b><span></span></button>`).join('');

    const show = async (url, alt) => {
      const mine = ++turn, img = new Image();
      img.src = url; img.alt = alt;
      try { await img.decode(); } catch (e) { /* show it anyway */ }
      if (mine !== turn) return;
      const old = [...stage.querySelectorAll('img')];
      if (still) old.forEach(o => o.remove());
      else { img.className = 'in'; old.forEach(o => { o.alt = ''; }); img.addEventListener('animationend', () => old.forEach(o => o.remove())); }
      stage.insertBefore(img, clear);
    };
    const paint = () => {
      const l = LOOKS[look];
      looks.querySelectorAll('button').forEach(b => {
        const on = b.dataset.look === look;
        b.setAttribute('aria-pressed', on);
        b.lastElementChild.textContent = on ? 'Wearing it' : 'Try this look';
      });
      clear.hidden = shop.hidden = !l;
      swap.hidden = !l || l.bottoms.length < 2;
      list.replaceChildren();
      if (!l) return;
      chips.innerHTML = l.bottoms.map(b => `<button type="button" data-bottom="${b}" aria-pressed="${b === bottom}">${BOTTOMS[b].label}</button>`).join('');
      notes.href = '#' + l.post;
      for (const asin of [...l.items, ...BOTTOMS[bottom].items]) {
        const card = document.querySelector(`.shop-look li.pick[data-asin="${asin}"]`);
        if (card) list.append(card.cloneNode(true));
      }
    };
    const wear = (k, b) => {
      if (k === look && b === bottom) return;
      look = k; bottom = b; paint();
      show(k ? src(k, b) : DIR + 'plain.webp?v=1', k ? `Mannequin wearing the ${LOOKS[k].name.toLowerCase()} look with ${BOTTOMS[b].label.toLowerCase()}` : 'White store mannequin with no outfit on');
      if (k) {
        window.dataLayer = window.dataLayer || [];
        (window.gtag || function () { dataLayer.push(arguments); })('event', 'mannequin_try', { look: k + '-' + b });
      }
    };
    looks.addEventListener('click', e => { const b = e.target.closest('button'); if (b) wear(b.dataset.look, LOOKS[b.dataset.look].bottoms[0]); });
    chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const k = b.dataset.bottom; wear(look, k); chips.querySelector(`[data-bottom="${k}"]`).focus({ preventScroll: true }); } });
    clear.addEventListener('click', () => { wear(null, null); looks.querySelector('button').focus({ preventScroll: true }); });
    document.querySelectorAll('.mq-try').forEach(a => {
      const l = LOOKS[a.dataset.look]; if (!l) return;
      a.hidden = false;
      a.addEventListener('click', () => wear(a.dataset.look, l.bottoms[0]));
    });
    root.hidden = false;
    paint();
  }
}
