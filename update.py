"""Refresh the direct F-Droid APK links in apk.js."""
import hashlib
import json
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ABIS = r"arm64-v8a|armeabi-v7a|x86_64|x86\b"


def get(url, **kw):
    req = urllib.request.Request(url, headers={"User-Agent": "car-apps-updater"}, **kw)
    return urllib.request.urlopen(req, timeout=30)


def newest(app):
    """Newest recommended APK that runs on the car (arm64); None on any failure."""
    try:
        top = json.load(get(f"https://f-droid.org/api/v1/packages/{app}"))["suggestedVersionCode"]
        page = get(f"https://f-droid.org/en/packages/{app}/").read().decode()
        found = []
        for block in re.split(r'<li class="package-version"', page)[1:]:
            m = re.search(r'href="(https://f-droid\.org/repo/[^"]+_(\d+)(?:_\w+)?\.apk)"', block)
            if not m:
                continue
            abis = set(re.findall(ABIS, block.split("package-version-download")[0]))
            if int(m[2]) <= top and (not abis or "arm64-v8a" in abis):
                found.append((int(m[2]), m[1]))
        url = max(found)[1]
        get(url, method="HEAD")
        return url
    except Exception as e:
        print(f"{app}: {e!r}", file=sys.stderr)
        return None


html = open("apps.html", encoding="utf-8").read()
ids = re.findall(r'"f","([^"]+)"', html)
try:
    links = json.loads(open("apk.js").read().split("=", 1)[1].rstrip().rstrip(";"))
except FileNotFoundError:
    links = {}
with ThreadPoolExecutor(6) as pool:
    for app, url in zip(ids, pool.map(newest, ids)):
        if url:
            links[app] = url  # on failure the previous link stays
missing = [a for a in ids if a not in links]
if missing:
    sys.exit(f"No link for: {missing}")
open("apk.js", "w").write("var APK=" + json.dumps({a: links[a] for a in ids}, indent=1) + ";\n")
# A new address for the changed file, so browsers never mix old and new files
stamp = hashlib.sha1(open("apk.js", "rb").read()).hexdigest()[:8]
html = re.sub(r'src="apk\.js(\?v=\w+)?"', f'src="apk.js?v={stamp}"', html)
open("apps.html", "w", encoding="utf-8").write(html)
print(len(ids), "links ready")
