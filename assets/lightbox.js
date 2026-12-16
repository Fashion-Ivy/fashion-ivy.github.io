/* Click a photo to see it bigger. Product photos also get a Check price button. */
{
  const sel = 'article.post img.lead, img.look-img, .hero img:not(.hero-scarf), main.page img, .pimg img';
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.hidden = true;
  lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Enlarged photo');
  lb.innerHTML = '<button class="lb-close" type="button" aria-label="Close">&times;</button><figure><img alt=""><figcaption></figcaption></figure>';
  document.body.append(lb);
  const big = lb.querySelector('img'), cap = lb.querySelector('figcaption'), closeBtn = lb.querySelector('.lb-close');
  let last = null;

  function open(img) {
    last = document.activeElement;
    const link = img.closest('.pimg');
    let src = img.dataset.large || img.currentSrc || img.src;
    if (/images\.unsplash\.com/.test(src)) src = src.replace(/([?&])w=\d+/, '$1w=1600');
    big.src = src;
    big.alt = img.alt || '';
    cap.textContent = '';
    if (link) {
      const li = img.closest('li');
      const name = li && li.querySelector('.pick-text strong');
      if (name) { const s = document.createElement('strong'); s.textContent = name.textContent; cap.append(s); }
      const a = document.createElement('a');
      a.className = 'lb-buy'; a.href = link.href; a.target = '_blank'; a.rel = 'sponsored nofollow noopener'; a.textContent = (li && li.querySelector('a.btn') && li.querySelector('a.btn').textContent) || 'Check price';
      cap.append(a);
    } else if (img.alt) {
      cap.textContent = img.alt;
    }
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('open'));
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function close() {
    lb.classList.remove('open'); lb.hidden = true; big.removeAttribute('src');
    document.body.style.overflow = '';
    if (last) last.focus();
  }

  document.querySelectorAll(sel).forEach(img => {
    if (img.closest('.card')) return; // home/shop cards open their post instead
    img.classList.add('zoomable');
    const link = img.closest('.pimg');
    if (!link) { img.tabIndex = 0; img.setAttribute('role', 'button'); img.setAttribute('aria-label', 'Enlarge photo' + (img.alt ? ': ' + img.alt : '')); }
  });
  document.addEventListener('click', e => {
    const img = e.target.closest && e.target.closest(sel);
    if (!img || !img.classList.contains('zoomable')) return;
    e.preventDefault(); open(img);
  });
  document.addEventListener('keydown', e => {
    if (!lb.hidden && e.key === 'Escape') close();
    else if (lb.hidden && (e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('zoomable') && e.target.tagName === 'IMG') { e.preventDefault(); open(e.target); }
  });
  lb.addEventListener('click', e => { if (!e.target.closest('.lb-buy')) close(); });
}
