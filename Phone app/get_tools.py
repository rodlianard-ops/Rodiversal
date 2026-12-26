"""python -I get_tools.py <new empty folder>: the three approved downloads, checked against the makers' checksums, then unpacked."""
import hashlib, json, sys, urllib.request, zipfile
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
D = Path(sys.argv[1]); D.mkdir(parents=True); UA = {"User-Agent": "video-editor/1.0"}
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60)
JDK = "OpenJDK17U-jdk_x64_windows_hotspot_17.0.21.1_2.zip"
want = []
for x in json.load(get("https://api.adoptium.net/v3/assets/latest/17/hotspot?architecture=x64&image_type=jdk&os=windows&vendor=eclipse")):
    p = x["binary"]["package"]
    if p["name"] == JDK: want.append(("jdk", p["link"], p["size"], "sha256", p["checksum"]))
for c in ET.fromstring(get("https://dl.google.com/android/repository/repository2-3.xml").read()).iter("complete"):
    u = c.findtext("url"); k = {"build-tools_r36.1_windows.zip": "tools", "platform-36_r02.zip": "platform"}.get(u)
    if k: want.append((k, "https://dl.google.com/android/repository/" + u, int(c.findtext("size")), "sha1", c.findtext("checksum")))
assert sorted(w[0] for w in want) == ["jdk", "platform", "tools"], want
def one(w):
    k, u, size, how, sum_ = w; z, h, n = D / (k + ".zip"), hashlib.new(how), 0
    with get(u) as r, open(z, "wb") as f:
        while b := r.read(1 << 20): f.write(b); h.update(b); n += len(b)
    assert n == size and h.hexdigest() == sum_.lower(), f"{k}: size or checksum is wrong"
    out = D / k; out.mkdir()
    with zipfile.ZipFile(z) as a:
        assert all((out / m).resolve().is_relative_to(out.resolve()) for m in a.namelist())
        a.extractall(out)
    z.unlink(); return f"{k}: {n / 1e6:.0f} MB, {how} ok"
with ThreadPoolExecutor(3) as t: print("\n".join(t.map(one, want)))
for n in ("javac.exe", "aapt2.exe", "d8.bat", "apksigner.bat", "zipalign.exe", "android.jar"): print(n, next((str(p.relative_to(D)) for p in D.rglob(n)), "MISSING"))
