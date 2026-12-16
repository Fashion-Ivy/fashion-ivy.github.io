"""Add the conversion layout to every post (safe to run again).

For each posts/*.html it adds:
  - a "Our #1 pick" box under the title (Look 1's key piece, with Check price
    and a jump to the looks), so the main offer is above the fold;
  - a "Shop this look" jump link under every look heading;
  - a "Still deciding?" box after Look 3 that repeats the #1 pick;
  - a "Key piece" badge on the first product of each look (CSS);
  - the sticky mobile Check price bar (assets/funnel.js).
Run: python3 scripts/funnel_layout.py
"""
import glob, html, re

def text(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s)).strip()

for f in sorted(glob.glob("posts/*.html")):
    s = open(f, encoding="utf-8").read()
    if 'class="top-pick"' in s:
        print("already done", f)
        continue
    looks = list(re.finditer(r'<section class="look" id="([^"]+)">', s))
    first_id = looks[0].group(1)
    first_sec = s[looks[0].start():s.index("</section>", looks[0].start())]
    li = re.search(r'<li class="pick" data-asin="\w+">.*?</li>', first_sec, re.S).group(0)
    name = text(re.search(r"<strong>(.*?)</strong>", li, re.S).group(1))
    link = re.search(r'<a class="btn" href="([^"]+)"', li).group(1)
    look_title = text(re.search(r"<h2>(.*?)</h2>", first_sec, re.S).group(1))
    n = len(looks)

    # 1) #1 pick box right after the meta line, before the lead photo
    top = ('<aside class="top-pick" id="top-pick"><div class="tp-label">Short on time? Our #1 pick</div>'
           f'<ul class="tp-list">{li}</ul>'
           f'<p class="tp-foot">It\'s the key piece in <a href="#{first_id}">Look 1: {html.escape(look_title)}</a>. '
           f'Or <a href="#which">find the look that fits your plans</a>. '
           'Affiliate link: it opens Amazon, where you can check sizes, reviews and the delivery date.</p></aside>\n')
    s = re.sub(r'(<div class="meta">.*?</div>\n)', lambda m: m.group(1) + top, s, count=1, flags=re.S)

    # anchor for the "which look is yours" box
    s = s.replace('<div class="which">', '<div class="which" id="which">', 1)

    # 2) "Shop this look" jump under each look heading + ids on shop blocks
    def look_fix(m):
        sec = m.group(0)
        lid = re.match(r'<section class="look" id="([^"]+)">', sec).group(1)
        sec = re.sub(r'(<div class="look-num">.*?</div>\n<h2>.*?</h2>)',
                     lambda h: h.group(1) + f'\n<a class="look-jump" href="#shop-{lid}">Shop this look &darr;</a>', sec, count=1, flags=re.S)
        sec = sec.replace('<div class="shop-look">', f'<div class="shop-look" id="shop-{lid}">', 1)
        return sec
    s = re.sub(r'<section class="look" id="[^"]+">.*?</section>', look_fix, s, flags=re.S)

    # 3) "Still deciding?" after Look 3 (or the middle look on shorter posts)
    looks = list(re.finditer(r'<section class="look" id="([^"]+)">', s))
    k = min(2, n - 2) if n > 2 else 0
    end = s.index("</section>", looks[k].start()) + len("</section>")
    mid = ('\n<div class="mid-cta"><div><strong>Still deciding?</strong> '
           f'Start with our #1 pick, the {html.escape(name)}. It\'s the piece that does the most work in Look 1.</div>'
           f'<div class="mid-cta-btns"><a class="btn buy" href="{link}" rel="sponsored nofollow noopener" target="_blank">Check price</a>'
           '<a class="btn ghost" href="#which">Help me choose</a></div></div>\n')
    s = s[:end] + mid + s[end:]

    # 4) sticky mobile bar script
    if "funnel.js" not in s:
        s = s.replace("</body>", '<script src="../assets/funnel.js?v=1"></script></body>', 1)
    open(f, "w", encoding="utf-8").write(s)
    print("updated", f, "-", name)
