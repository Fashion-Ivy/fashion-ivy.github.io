/* Adds a "Save to Pinterest" button to the homepage hero photo and every post's lead photo.
   Uses Pinterest's plain share link, so no Pinterest script or cookie loads on the page.
   The pin gets a tall 2:3 version of the photo, the page title + description, and a link back here. */
(function () {
  var photos = document.querySelectorAll('article.post img.lead, .hero-pic > img:not(.hero-scarf)');
  if (!photos.length) return;
  var get = function (sel, attr) { var el = document.querySelector(sel); return el ? el.getAttribute(attr) || '' : ''; };
  var url = get('link[rel="canonical"]', 'href') || location.origin + location.pathname;
  var title = get('meta[property="og:title"]', 'content') || document.title;
  var text = (title + '. ' + get('meta[name="description"]', 'content')).slice(0, 500);

  photos.forEach(function (img) {
    var media = img.src;
    if (/images\.unsplash\.com/.test(media)) {
      media = media.split('?')[0] + '?auto=format&fit=crop&crop=faces,entropy&w=1000&h=1500&q=80';
    }
    var box = img.closest('.hero-pic');
    if (!box) {
      box = document.createElement('div');
      box.className = 'pin-wrap';
      img.parentNode.insertBefore(box, img);
      box.appendChild(img);
    }
    var a = document.createElement('a');
    a.className = 'pin-save';
    a.href = 'https://www.pinterest.com/pin/create/button/?url=' + encodeURIComponent(url) +
      '&media=' + encodeURIComponent(media) + '&description=' + encodeURIComponent(text);
    a.target = '_blank';
    a.rel = 'noopener nofollow';
    a.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 2h8v2l-1.5 1v5.5L18 14v2h-5v5l-1 2-1-2v-5H6v-2l3.500-3.500V5L8 4z"/></svg>Save to Pinterest';
    a.addEventListener('click', function () {
      window.dataLayer = window.dataLayer || [];
      (window.gtag || function () { dataLayer.push(arguments); })('event', 'pinterest_save', { link_url: url, transport_type: 'beacon' });
    });
    box.appendChild(a);
  });
})();
