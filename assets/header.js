// Sticky header: hamburger menu and search panel toggles
(function () {
  var header = document.querySelector('header.site');
  if (!header) return;
  var pairs = [].slice.call(header.querySelectorAll('.hdr-btn')).map(function (btn) {
    return { btn: btn, panel: document.getElementById(btn.getAttribute('aria-controls')), label: btn.getAttribute('aria-label') };
  }).filter(function (p) { return p.panel; });
  function setOpen(p, open) {
    p.panel.hidden = !open;
    p.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    p.btn.setAttribute('aria-label', open ? p.label.replace('Open', 'Close') : p.label);
  }
  function closeAll(except) { pairs.forEach(function (p) { if (p !== except) setOpen(p, false); }); }
  pairs.forEach(function (p) {
    p.btn.addEventListener('click', function () {
      var open = p.panel.hidden;
      closeAll(p);
      setOpen(p, open);
      if (open) { var input = p.panel.querySelector('input'); if (input) input.focus(); }
    });
    p.panel.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(p, false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = pairs.filter(function (p) { return !p.panel.hidden; })[0];
    closeAll();
    if (open) open.btn.focus();
  });
  document.addEventListener('click', function (e) { if (!header.contains(e.target)) closeAll(); });
})();
// Back to top: smooth scroll
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a.to-top');
  if (!a) return;
  e.preventDefault();
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
});
