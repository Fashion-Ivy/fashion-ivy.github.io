"""Fill product photos on posts from Amazon's Creators API.

Runs in GitHub Actions. Reads every <li class="pick" data-asin="..."> in posts/*.html and shop.html,
asks the Creators API for each product's primary image (medium for the card, large for click-to-enlarge), and writes it into the card.
Amazon asks that product data be refreshed at least every 24 hours, so this runs daily.
"""
import base64, glob, html, json, os, re, sys, time, urllib.error, urllib.request

CLIENT_ID = os.environ.get("CREATORS_CLIENT_ID", "").strip()
CLIENT_SECRET = os.environ.get("CREATORS_CLIENT_SECRET", "").strip()
_v = re.search(r"([23])(?:\.([123]))?", os.environ.get("CREATORS_VERSION") or "")
VERSION = f"{_v.group(1)}.{_v.group(2) or '1'}" if _v else "3.1"  # tolerate "v3.1", "3", "Version 2.1"
TAG = os.environ.get("PARTNER_TAG", "fashionivyblog-20").strip()
MARKET = "www.amazon.com"

if not CLIENT_ID or not CLIENT_SECRET:
    sys.exit("Missing CREATORS_CLIENT_ID / CREATORS_CLIENT_SECRET secrets.")


def post(url, data, headers):
    """POST JSON, waiting and retrying when Amazon says we're going too fast (HTTP 429)."""
    for attempt in range(5):
        time.sleep(1.5)  # the API allows about one request per second
        req = urllib.request.Request(url, data=data, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == 4:
                raise
            time.sleep(5 * (attempt + 1))


def token():
    if VERSION.startswith("2"):
        region = {"2.1": "us-east-1", "2.2": "eu-south-2", "2.3": "us-west-2"}[VERSION]
        basic = base64.b64encode(f"{CLIENT_ID}:{CLIENT_SECRET}".encode()).decode()
        body = b"grant_type=client_credentials&scope=creatorsapi/default"
        res = post(f"https://creatorsapi.auth.{region}.amazoncognito.com/oauth2/token", body,
                   {"Content-Type": "application/x-www-form-urlencoded", "Authorization": f"Basic {basic}"})
        return f"Bearer {res['access_token']}, Version {VERSION}"
    host = {"3.1": "api.amazon.com", "3.2": "api.amazon.co.uk", "3.3": "api.amazon.co.jp"}[VERSION]
    body = json.dumps({"grant_type": "client_credentials", "client_id": CLIENT_ID,
                       "client_secret": CLIENT_SECRET, "scope": "creatorsapi::default"}).encode()
    res = post(f"https://{host}/auth/o2/token", body, {"Content-Type": "application/json"})
    return f"Bearer {res['access_token']}"


def find(obj, key):
    """Walk the response and yield every dict that has `key` (keeps us safe from casing/nesting changes)."""
    if isinstance(obj, dict):
        if key in obj:
            yield obj
        for v in obj.values():
            yield from find(v, key)
    elif isinstance(obj, list):
        for v in obj:
            yield from find(v, key)


def images(asins, auth):
    out = {}
    for i in range(0, len(asins), 10):
        body = json.dumps({"itemIds": asins[i:i + 10], "itemIdType": "ASIN", "marketplace": MARKET,
                           "partnerTag": TAG, "resources": ["images.primary.medium", "images.primary.large"]}).encode()
        res = post("https://creatorsapi.amazon/catalog/v1/getItems", body,
                   {"Authorization": auth, "Content-Type": "application/json", "x-marketplace": MARKET})
        for item in find(res, "asin"):
            urls = {}
            for size in ("medium", "large"):
                for im in find(item, size):
                    if isinstance(im[size], dict) and im[size].get("url"):
                        urls[size] = im[size]["url"]
                        break
            med = urls.get("medium")
            if med and not med.endswith(".gif"):  # .gif = Amazon's "no image" placeholder
                large = urls.get("large")
                out[item["asin"]] = (med, large if large and not large.endswith(".gif") else med)
        for err in find(res, "errors"):
            print("API errors:", json.dumps(err["errors"])[:500])
    return out


files = glob.glob("posts/*.html") + ["shop.html", "index.html"]
pick_re = re.compile(r'<li class="pick" data-asin="([A-Z0-9]{10})">(?:<a class="pimg".*?</a>)?', re.S)
asins = sorted({a for f in files for a in pick_re.findall(open(f, encoding="utf-8").read())})
print(f"{len(asins)} products")
found = images(asins, token())
print(f"{len(found)} images found")

for f in files:
    s = open(f, encoding="utf-8").read()

    def fill(m):
        asin = m.group(1)
        head = f'<li class="pick" data-asin="{asin}">'
        if asin not in found:
            return head
        # Reuse the card's own "Check price" link (e.g. an Amazon deep link) so the photo
        # link always matches it; fall back to the plain product link.
        rest = m.string[m.end():m.string.find("</li>", m.end())]
        btn = re.search(r'class="btn" href="([^"]+)"', rest)
        name = re.search(r"<strong>(.*?)</strong>", rest, re.S)
        alt = re.sub("<[^>]+>", "", name.group(1)).strip().replace('"', "&quot;") if name else ""
        link = btn.group(1) if btn else html.escape(f"https://www.amazon.com/dp/{asin}?tag={TAG}")
        return (head + f'<a class="pimg" href="{link}" rel="sponsored nofollow noopener" target="_blank">'
                f'<img src="{html.escape(found[asin][0])}" data-large="{html.escape(found[asin][1])}" alt="{alt}" loading="lazy"></a>')

    new = pick_re.sub(fill, s)
    if new != s:
        open(f, "w", encoding="utf-8").write(new)
        print("updated", f)
