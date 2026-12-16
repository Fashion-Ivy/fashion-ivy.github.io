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
    req = {"keywords": q, "itemCount": 10, "marketplace": ns["MARKET"], "partnerTag": ns["TAG"],
           "resources": ["itemInfo.title", "images.primary.medium", "offersV2.listings.price",
                         "customerReviews.count", "customerReviews.starRating"]}
    if os.environ.get("MIN_PRICE"):  # dollars
        req["minPrice"] = int(float(os.environ["MIN_PRICE"]) * 100)
    if os.environ.get("MIN_RATING"):
        req["minReviewsRating"] = int(os.environ["MIN_RATING"])
    body = json.dumps(req).encode()
    try:
        res = ns["post"]("https://creatorsapi.amazon/catalog/v1/searchItems", body,
                         {"Authorization": auth, "Content-Type": "application/json", "x-marketplace": ns["MARKET"]})
    except Exception as e:  # keep going on one bad query
        print(f"## {q}\nERROR {e}\n")
        continue
    print(f"## {q}")
    if os.environ.get("DEBUG") and q == os.environ.get("QUERIES", "").splitlines()[0].strip():
        print("RAW", json.dumps(res)[:3000])
    for item in ns["find"](res, "asin"):
        title = next((t.get("displayValue") for t in ns["find"](item, "displayValue")), "")
        img = next((im["medium"].get("url") for im in ns["find"](item, "medium") if isinstance(im["medium"], dict)), "")
        price = next((pr.get("money", pr).get("displayAmount") or pr.get("displayAmount") for pr in ns["find"](item, "price") if isinstance(pr.get("price"), dict) for pr in [pr["price"]]), "")
        rev = next((r["customerReviews"] for r in ns["find"](item, "customerReviews")), {})
        stars = (rev.get("starRating") or {}).get("value", "") if isinstance(rev.get("starRating"), dict) else rev.get("starRating", "")
        print(f'RESULT\t{item["asin"]}\t{img}\t{price}\t{stars}\t{rev.get("count", "")}\t{title[:150]}')
    print()
