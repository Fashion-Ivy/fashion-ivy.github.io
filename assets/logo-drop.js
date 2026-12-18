// Logo button drop: when the reader scrolls, the gold button (the "o" in the logo)
// falls out, hangs on a pink thread and swings. Back at the top it is pulled back up.
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var img = document.querySelector('header.site a.logo img');
  if (!img || !window.fetch || !window.requestAnimationFrame) return;
  var src = img.getAttribute('src');
  if (!/logo\.svg/.test(src)) return;
  var btnSrc = src.replace(/logo\.svg.*$/, 'logo-button.svg');

  // Button centre inside logo.svg (viewBox 80 70 2123 540), as fractions of the image
  var CX = (1196.5 - 80) / 2123, CY = (368 - 70) / 540, SIZE = 215.5 / 540;

  fetch(src).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (svg) {
    var plain = svg.replace(/<g transform="translate\(860\.5[^"]*">[\s\S]*?<\/g>/, '');
    if (plain === svg) return;
    var url = URL.createObjectURL(new Blob([plain], { type: 'image/svg+xml' }));
    var link = img.parentNode;
    if (getComputedStyle(link).position === 'static') link.style.position = 'relative';

    var rig = document.createElement('span');
    rig.setAttribute('aria-hidden', 'true');
    rig.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none;transform-origin:0 0;z-index:2';
    var thread = document.createElement('span');
    thread.style.cssText = 'position:absolute;left:-1px;top:0;width:2px;height:0;background:#FF6FA5;border-radius:2px';
    var btn = document.createElement('img');
    btn.alt = '';
    btn.src = btnSrc;
    btn.style.cssText = 'position:absolute;max-width:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.25))';
    rig.appendChild(thread);
    rig.appendChild(btn);

    btn.onload = function () {
      img.src = url;
      link.appendChild(rig);
      start();
    };

    function start() {
      var len = 0, lenV = 0, ang = 0, angV = 0, lastY = window.scrollY;
      function tick() {
        var h = img.offsetHeight, d = h * SIZE;
        rig.style.left = (img.offsetLeft + img.offsetWidth * CX) + 'px';
        rig.style.top = (img.offsetTop + h * CY) + 'px';
        btn.style.width = btn.style.height = d + 'px';
        btn.style.left = btn.style.top = (-d / 2) + 'px';

        var y = window.scrollY, dy = y - lastY; lastY = y;
        var target = y > 40 ? d * 2.6 : 0;            // how far it drops
        lenV += (target - len) * 0.08; lenV *= 0.8;   // springy catch on the thread
        len += lenV;
        angV += -ang * 0.03 + dy * 0.0015;            // scrolling pushes the swing
        angV *= 0.95; ang += angV;
        ang = Math.max(-0.9, Math.min(0.9, ang));
        var swing = len > 2 ? ang : 0;

        rig.style.transform = 'rotate(' + swing + 'rad)';
        thread.style.height = Math.max(0, len) + 'px';
        btn.style.transform = 'translateY(' + len + 'px) rotate(' + (-swing * 0.6) + 'rad)';
        requestAnimationFrame(tick);
      }
      tick();
    }
  }).catch(function () {});
})();
