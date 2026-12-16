/* Google tag GTM-KB22SJZ2 (Google Analytics) is pasted in the <head> of every
   page. This file adds an "affiliate_click" event for every Check price /
   product click, so Amazon clicks can be counted per post and per product. */
(function () {
  window.dataLayer = window.dataLayer || [];
  var gtag = window.gtag || function () { dataLayer.push(arguments); };

  function isAffiliate(href) { return /(^https?:\/\/)?(www\.)?(amazon\.|amzn\.|link\.amazon)/i.test(href || ''); }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !isAffiliate(a.getAttribute('href'))) return;
    var pick = a.closest('li.pick, .product');
    var name = pick && pick.querySelector('strong');
    var where = a.closest('.top-pick') ? 'top_pick'
      : a.closest('.mid-cta') ? 'still_deciding'
      : a.closest('.sticky-buy, .funnel-bar, [class*="sticky"]') ? 'sticky_bar'
      : a.closest('.lb, .lightbox') ? 'lightbox'
      : a.classList.contains('pimg') ? 'product_photo'
      : 'check_price';
    var sec = a.closest('section[id]');
    gtag('event', 'affiliate_click', {
      item_name: name ? name.textContent.trim().slice(0, 100) : (a.textContent || '').trim().slice(0, 100),
      item_id: pick && pick.getAttribute('data-asin') || '',
      link_url: a.href,
      click_spot: where,
      page_section: sec ? sec.id : '',
      transport_type: 'beacon'
    });
  }, true);
})();
