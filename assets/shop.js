/* Shop page: show one look at a time (tabs) and the first 8 finds of a look,
   with a "Show all" button. Without JS every section shows, so search and
   the photo job still see every product. */
(function () {
  var page = document.querySelector('.shop-page');
  var nav = document.querySelector('.shop-jump');
  if (!page || !nav) return;
  var groups = [].slice.call(page.querySelectorAll('.shop-group'));
  var tabs = [].slice.call(nav.querySelectorAll('a[href^="#"]'));
  var LIMIT = 8;
  page.classList.add('js-tabs');

  groups.forEach(function (g) {
    var items = g.querySelectorAll('li.pick');
    if (items.length <= LIMIT) return;
    g.classList.add('collapsed');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ghost show-all';
    b.textContent = 'Show all ' + items.length + ' finds';
    b.addEventListener('click', function () { g.classList.remove('collapsed'); b.remove(); });
    g.appendChild(b);
  });

  function show(id, scroll) {
    var target = groups.filter(function (g) { return g.id === id; })[0] || groups[0];
    groups.forEach(function (g) { g.classList.toggle('active', g === target); });
    tabs.forEach(function (t) {
      var on = t.getAttribute('href') === '#' + target.id;
      t.classList.toggle('active', on);
      if (on) { t.setAttribute('aria-current', 'true'); if (t.scrollIntoView && scroll) t.scrollIntoView({block: 'nearest', inline: 'center'}); }
      else t.removeAttribute('aria-current');
    });
    if (scroll && nav.getBoundingClientRect().top < 0) nav.scrollIntoView();
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function (e) {
      e.preventDefault();
      var id = t.getAttribute('href').slice(1);
      history.replaceState(null, '', '#' + id);
      show(id, true);
    });
  });
  window.addEventListener('hashchange', function () { show(location.hash.slice(1), true); });
  show(location.hash.slice(1), false);
  if (location.hash) nav.scrollIntoView();
})();
