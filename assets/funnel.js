/* Sticky "Check price" bar on phones: shows the post's #1 pick once the
   reader scrolls past it, and hides at the end-of-post call to action. */
{
  const top = document.getElementById('top-pick');
  const li = top && top.querySelector('li.pick');
  const buy = li && li.querySelector('a.btn');
  if (buy) {
    const bar = document.createElement('div');
    bar.className = 'sticky-buy'; bar.hidden = true;
    const t = document.createElement('div'); t.className = 'sb-text';
    const k = document.createElement('span'); k.textContent = (document.querySelector('.top-pick') && document.querySelector('.top-pick').dataset.sticky) || 'Our #1 pick';
    const n = document.createElement('strong'); n.textContent = li.querySelector('.pick-text strong').textContent;
    t.append(k, n);
    const a = document.createElement('a'); a.className = 'btn'; a.textContent = buy.textContent || 'Check price';
    a.href = buy.href; a.target = '_blank'; a.rel = 'sponsored nofollow noopener';
    bar.append(t, a); document.body.append(bar);
    const end = document.querySelector('.end-cta');
    let pastTop = false, atEnd = false;
    const show = () => { bar.hidden = !(pastTop && !atEnd); document.body.classList.toggle('has-sticky', !bar.hidden); };
    new IntersectionObserver(([e]) => { pastTop = !e.isIntersecting && e.boundingClientRect.top < 0; show(); }).observe(top);
    if (end) new IntersectionObserver(([e]) => { atEnd = e.isIntersecting || e.boundingClientRect.top < 0; show(); }).observe(end);
  }
}
