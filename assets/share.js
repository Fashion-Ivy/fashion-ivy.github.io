/* Share buttons for posts: fills every .share-bar with Facebook, X, Pinterest
   and Instagram. Instagram has no web share link, so it opens the phone's
   share sheet (Instagram is in it on iPhone/Android) and falls back to
   copying the link on desktop. Each click sends a GA "share" event. */
(function () {
  var bars = document.querySelectorAll('.share-bar');
  if (!bars.length) return;
  var meta = function (p) { var m = document.querySelector('meta[property="' + p + '"]'); return m ? m.content : ''; };
  var canon = document.querySelector('link[rel="canonical"]');
  var url = canon ? canon.href : location.href.split('#')[0];
  var title = meta('og:title') || document.title;
  var img = meta('og:image') || (document.querySelector('img.lead') || {}).src || '';
  var e = encodeURIComponent;
  var slug = location.pathname.split('/').pop().replace('.html', '');
  var icons = {
    facebook: '<path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/>',
    x: '<path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"/>',
    pinterest: '<path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.8-2.5.9 0 1.3.7 1.3 1.5 0 .9-.6 2.2-.9 3.4-.2 1 .5 1.9 1.6 1.9 1.9 0 3.3-2 3.3-4.9 0-2.6-1.8-4.4-4.5-4.4-3 0-4.8 2.3-4.8 4.6 0 .9.4 1.9.8 2.4.1.1.1.2.1.3l-.3 1.2c0 .2-.2.3-.4.2-1.4-.6-2.2-2.6-2.2-4.2 0-3.4 2.5-6.6 7.2-6.6 3.8 0 6.7 2.7 6.7 6.3 0 3.7-2.4 6.8-5.6 6.8-1.1 0-2.2-.6-2.5-1.3l-.7 2.6c-.2 1-.9 2.2-1.4 2.9A10 10 0 1 0 12 2z"/>',
    instagram: '<path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21.9 8c-.1-1.6-.4-3-1.6-4.2S17.6 2.2 16 2.1C14.4 2 9.6 2 8 2.1c-1.6.1-3 .4-4.2 1.6S2.2 6.4 2.1 8C2 9.6 2 14.4 2.1 16c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.6.1 6.4.1 8 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.6.1-6.4 0-8zM19.8 18a3.2 3.2 0 0 1-1.8 1.8c-1.3.5-4.3.4-6 .4s-4.7.1-6-.4A3.2 3.2 0 0 1 4.2 18c-.5-1.3-.4-4.3-.4-6s-.1-4.7.4-6A3.2 3.2 0 0 1 6 4.2c1.3-.5 4.3-.4 6-.4s4.7-.1 6 .4A3.2 3.2 0 0 1 19.8 6c.5 1.3.4 4.3.4 6s.1 4.7-.4 6z"/>'
  };
  var links = {
    facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + e(url),
    x: 'https://twitter.com/intent/tweet?url=' + e(url) + '&text=' + e(title),
    pinterest: 'https://www.pinterest.com/pin/create/button/?url=' + e(url) + '&media=' + e(img) + '&description=' + e(title)
  };
  var names = { facebook: 'Facebook', x: 'X', pinterest: 'Pinterest', instagram: 'Instagram' };
  function track(m) { if (window.gtag) gtag('event', 'share', { method: m, content_type: 'article', item_id: slug }); }
  function svg(k) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">' + icons[k] + '</svg>'; }

  bars.forEach(function (bar) {
    var label = bar.getAttribute('data-label');
    var h = label ? '<span class="share-label">' + label + '</span>' : '';
    ['pinterest', 'facebook', 'x'].forEach(function (k) {
      h += '<a class="share-btn s-' + k + '" href="' + links[k] + '" target="_blank" rel="noopener" data-net="' + k + '" aria-label="Share on ' + names[k] + '">' + svg(k) + '</a>';
    });
    h += '<button type="button" class="share-btn s-instagram" data-net="instagram" aria-label="Share to Instagram">' + svg('instagram') + '</button><span class="share-msg" role="status"></span>';
    bar.innerHTML = h;
    bar.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-net]'); if (!b) return;
      var net = b.getAttribute('data-net'); track(net);
      if (net !== 'instagram') return;
      var msg = bar.querySelector('.share-msg');
      if (navigator.share) {
        navigator.share({ title: title, url: url }).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(function () { msg.textContent = 'Link copied. Paste it in your Instagram story or bio.'; setTimeout(function () { msg.textContent = ''; }, 4000); });
      }
    });
  });
})();
