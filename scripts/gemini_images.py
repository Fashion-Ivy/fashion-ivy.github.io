"""Make a post's outfit photos with the Gemini API.

Runs in GitHub Actions with the GEMINI_API_KEY secret. Reads every assets/prompts/*.json and creates
only the photos that don't exist yet, so running it twice doesn't pay twice. To redo one, delete its
.jpg and run again. The first photo is sent along with the rest, so the same woman and skirt appear
in all of them.
"""
import base64, glob, io, json, os, sys, time, urllib.error, urllib.request
from PIL import Image, ImageOps

KEY = os.environ.get("GEMINI_API_KEY", "").strip()
MODEL = os.environ.get("GEMINI_IMAGE_MODEL", "").strip() or "gemini-3.1-flash-image"
if not KEY:
    sys.exit("Missing the GEMINI_API_KEY secret.")
URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"


def generate(prompt, ratio, ref=None):
    parts = [{"text": prompt}]
    if ref:
        parts.append({"inlineData": {"mimeType": "image/jpeg", "data": base64.b64encode(ref).decode()}})
    body = json.dumps({"contents": [{"parts": parts}], "generationConfig": {
        "responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": ratio, "imageSize": "2K"}}}).encode()
    for attempt in range(4):
        req = urllib.request.Request(URL, data=body, headers={"Content-Type": "application/json", "x-goog-api-key": KEY})
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                res = json.load(r)
        except urllib.error.HTTPError as err:
            msg = err.read().decode()[:600]
            if err.code in (429, 500, 503) and attempt < 3:
                time.sleep(20 * (attempt + 1))
                continue
            sys.exit(f"Gemini said {err.code}: {msg}")
        for c in res.get("candidates", []):
            for p in c.get("content", {}).get("parts", []):
                if "inlineData" in p and not p.get("thought"):
                    return base64.b64decode(p["inlineData"]["data"])
        print("no image returned:", json.dumps(res)[:400])
    sys.exit("Gemini returned no image.")


for f in sorted(glob.glob("assets/prompts/*.json")):
    job = json.load(open(f, encoding="utf-8"))
    os.makedirs(job["folder"], exist_ok=True)
    ref = None
    for n, im in enumerate(job["images"]):
        out = os.path.join(job["folder"], im["file"])
        if not os.path.exists(out):
            text = job["style"] + "\n\n" + im["prompt"]
            if ref:
                text += "\n\n" + job["reference_note"]
            raw = Image.open(io.BytesIO(generate(text, im["ratio"], ref))).convert("RGB")
            ImageOps.fit(raw, tuple(im["size"]), Image.LANCZOS, centering=(0.5, 0.4)).save(out, quality=84, progressive=True)
            print("made", out)
        if n == 0:
            ref = open(out, "rb").read()
