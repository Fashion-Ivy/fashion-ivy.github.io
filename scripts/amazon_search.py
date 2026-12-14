"""Helper for picking products: search Amazon via the Creators API and print ASIN, title and image.

Run it from the "Search Amazon products" workflow. Each line of QUERIES is one search.
Only items the API returns are listed, so every result can show a real photo on the site.
"""
import json, os, re, sys, time, urllib.request

sys.argv = sys.argv[:1]
os.environ.setdefault("CREATORS_CLIENT_ID", "")
import importlib.util
spec = importlib.util.spec_from_file_location("ai", os.path.join(os.path.dirname(__file__), "amazon_images.py"))
src = open(spec.origin, encoding="utf-8").read().split('files = glob.glob("posts/*.html")')[0]
ns = {"__name__": "ai"}
exec(compile(src, spec.origin, "exec"), ns)

auth = ns["token"]()
for q in [l.strip() for l in os.environ.get("QUERIES", "").splitlines() if l.strip()]:
    time.sleep(2)  # the API allows about one request per second
    body = json.dumps({"keywords": q, "itemCount": 6, "marketplace": ns["MARKET"], "partnerTag": ns["TAG"],
                       "resources": ["itemInfo.title", "images.primary.medium"]}).encode()
    try:
        res = ns["post"]("https://creatorsapi.amazon/catalog/v1/searchItems", body,
                         {"Authorization": auth, "Content-Type": "application/json", "x-marketplace": ns["MARKET"]})
    except Exception as e:  # keep going on one bad query
        print(f"## {q}\nERROR {e}\n")
        continue
    print(f"## {q}")
    for item in ns["find"](res, "asin"):
        title = next((t.get("displayValue") for t in ns["find"](item, "displayValue")), "")
        img = next((im["medium"].get("url") for im in ns["find"](item, "medium") if isinstance(im["medium"], dict)), "")
        print(f'RESULT\t{item["asin"]}\t{img}\t{title[:150]}')
    print()
