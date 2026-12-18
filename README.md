# Fashion Ivy

Fashion blog site, hosted free on GitHub Pages. Plain HTML and CSS, no build step.

- `index.html` home page with latest posts
- `posts/` one HTML file per blog post (copy `winter-capsule-wardrobe.html` to start a new one)
- `shop.html` quick shop page for affiliate picks
- `about.html`, `disclosure.html`
- `assets/style.css` colors and fonts (change the `:root` values to restyle the site)

## Search
`search.html` + `assets/search.js` search the site in the browser. They find posts by reading the home page, so **a new post becomes searchable once it has a card on `index.html`**. Each `<section class="look" id="...">` in a post shows up as its own result. Shop items are included once their link isn't `#`.

## Conversion layout
After adding or rebuilding a post, run `python3 scripts/funnel_layout.py`. It adds the "#1 pick" box under the title, "Shop this look" jumps, the "Still deciding?" box after Look 3 and the sticky mobile Check price bar (`assets/funnel.js`). It skips posts that already have it.

## Save to Pinterest
`assets/pin-save.js` adds the button to any `img.lead` in a post. The home hero photo links to a shoppable look instead (`.shop-badge`), so a first tap keeps visitors on the site. New posts copied from an existing one get it automatically.
