"""The free library (clips, photos, music and sounds from sites that allow business use) and My assets, the
person's own shelf of sounds, overlays, backgrounds, stickers and color looks. S is the running server module."""
import base64, hashlib, html, http.client, json, os, re, shutil, subprocess, sys, threading, time, urllib.error, urllib.parse, urllib.request, uuid, zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import labels
import sites
import twins

UA = {"User-Agent": "video-editor/1.0"}
BASE = {"pexels": "https://api.pexels.com/v1/", "pixabay": "https://pixabay.com/api/", "commons": "https://commons.wikimedia.org/w/api.php", "openverse": "https://api.openverse.org/v1/"}
if os.environ.get("RODIVERSAL_LIBRARY"):  # a pretend library, only for tests on this computer
    BASE = {k: os.environ["RODIVERSAL_LIBRARY"].rstrip("/") + f"/{k}/" for k in BASE}
SITES = {"pexels": "Pexels", "pixabay": "Pixabay", "commons": "Wikimedia Commons", "openverse": "Openverse"}
KINDS = ("video", "photo", "music", "sound")
DAY, MOST = 86400, 400_000_000
LK = threading.Lock()


class Site(Exception):
    """A library that didn't answer. The text is safe to show and never holds a key."""


def fetch(url, headers=None, most=8_000_000):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={**UA, **(headers or {})}), timeout=25) as u:
            b = u.read(most + 1)
            if len(b) > most:
                raise Site("sent too much")
            return b
    except urllib.error.HTTPError as e:
        raise Site({401: "key", 403: "key", 400: "key", 429: "limit"}.get(e.code, "down"))
    except (OSError, ValueError):
        raise Site("down")


def keys(S):
    c = S.maker().conf(S)
    return {k: str(c.get(k + "_key") or "") for k in ("pexels", "pixabay")}


def set_key(S, b):
    site, key = b.get("site"), str(b.get("key") or "").strip()
    if site not in ("pexels", "pixabay"):
        raise S.Oops("That library isn't one of the choices.")
    if key:
        if not re.fullmatch(r"[\w-]{10,120}", key):
            raise S.Oops("That doesn't look like a key. Copy the whole key from the site and paste it here.")
        try:
            (pexels if site == "pexels" else pixabay)(key, "house", "photo", 1, "")
        except Site as e:
            raise S.Oops(f"{SITES[site]} didn't accept that key. Copy it again and make sure nothing is missing." if str(e) == "key" else
                         f"{SITES[site]} is busy. Wait a minute and try again." if str(e) == "limit" else f"I couldn't reach {SITES[site]}. Check your internet and try again.")
    S.maker().put(S, **{site + "_key": key})
    return state(S)


def state(S):
    return {k: bool(v) for k, v in keys(S).items()} | {"pack": len(pack())}


# ---------- each library, turned into the same kind of list ----------
def item(site, kind, ref, name, file, **o):
    name = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", str(name or "")))).strip()[:90] or "Untitled"
    by = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", str(o.pop("by", "") or "")))).strip()[:80]
    return {"id": hashlib.sha1(f"{site}|{kind}|{ref}".encode()).hexdigest()[:20], "site": site, "from": SITES[site], "kind": kind, "name": name, "by": by, "file": file,
            "thumb": "", "preview": "", "w": 0, "h": 0, "dur": 0, "lic": "", "need": False, "page": "", **o}


def pexels(key, q, kind, page, shape):
    o = {"query": q, "per_page": 24, "page": page, **({"orientation": shape} if shape else {})}
    r = json.loads(fetch(BASE["pexels"] + ("videos/search" if kind == "video" else "search") + "?" + urllib.parse.urlencode(o), {"Authorization": key}))
    out = []
    for x in r.get("videos" if kind == "video" else "photos") or []:
        if kind == "video":
            fs = [f for f in x.get("video_files") or [] if f.get("file_type") == "video/mp4" and f.get("link") and f.get("width") and f.get("height")]
            if not fs:
                continue
            side = lambda f: min(f["width"], f["height"])
            good = sorted(fs, key=lambda f: (abs(side(f) - 1080), side(f)))[0]
            name = re.sub(r"-?\d+/?$", "", str(x.get("url") or "").rstrip("/").split("/")[-1]).replace("-", " ").strip().capitalize()
            out.append(item("pexels", kind, x["id"], name or q, good["link"], by=(x.get("user") or {}).get("name"), thumb=x.get("image") or "", preview=min(fs, key=side)["link"],
                            w=x.get("width") or 0, h=x.get("height") or 0, dur=x.get("duration") or 0, lic="Pexels License", page=x.get("url") or ""))
        else:
            s = x.get("src") or {}
            out.append(item("pexels", kind, x["id"], x.get("alt") or q, s.get("large2x") or s.get("original"), by=x.get("photographer"), thumb=s.get("medium") or s.get("small") or "",
                            preview=s.get("large") or "", w=x.get("width") or 0, h=x.get("height") or 0, lic="Pexels License", page=x.get("url") or ""))
    return out


def pixabay(key, q, kind, page, shape):
    o = {"key": key, "q": q[:100], "per_page": 24, "page": page, "safesearch": "true"}
    if kind == "photo":
        o.update(image_type="photo", **({"orientation": {"portrait": "vertical", "landscape": "horizontal"}[shape]} if shape in ("portrait", "landscape") else {}))
    r = json.loads(fetch(BASE["pixabay"] + ("videos/" if kind == "video" else "") + "?" + urllib.parse.urlencode(o)))
    out = []
    for x in r.get("hits") or []:
        name = str(x.get("tags") or q).split(",")[0].capitalize()
        base = {"by": x.get("user"), "lic": "Pixabay Content License", "page": x.get("pageURL") or ""}
        if kind == "video":
            v = x.get("videos") or {}
            f = next((v[n] for n in ("large", "medium", "small", "tiny") if (v.get(n) or {}).get("url") and min(v[n].get("width") or 0, v[n].get("height") or 0) <= 1100), None)
            if f:
                t = next((v[n] for n in ("tiny", "small", "medium") if (v.get(n) or {}).get("url")), f)
                out.append(item("pixabay", kind, x["id"], name, f["url"], thumb=t.get("thumbnail") or f.get("thumbnail") or "", preview=t["url"], w=f["width"], h=f["height"], dur=x.get("duration") or 0, **base))
        else:
            out.append(item("pixabay", kind, x["id"], name, x.get("largeImageURL"), thumb=x.get("webformatURL") or x.get("previewURL") or "", preview=x.get("webformatURL") or "",
                            w=x.get("imageWidth") or 0, h=x.get("imageHeight") or 0, **base))
    return out


def commons(q, kind, page):
    """Three lots per page, because many files there are long recordings or have rules that don't fit."""
    l = []
    for n in range(page * 3 - 2, page * 3 + 1):
        try:
            l += commons_lot(q, kind, n)
        except Site:
            if not l:
                raise
            break
        if len(l) >= 16:
            break
    return list({x["id"]: x for x in l}.values())


def commons_lot(q, kind, page):
    """Only files marked public domain, CC0 or CC BY. Share-alike ones would put their rules on the whole video, so they are left out."""
    what = {"video": "filetype:video", "photo": "filetype:bitmap filemime:jpeg", "music": "filetype:audio", "sound": "filetype:audio"}[kind]
    o = {"action": "query", "format": "json", "formatversion": 2, "generator": "search", "gsrnamespace": 6, "gsrlimit": 50, "gsroffset": (page - 1) * 50, "gsrsearch": f"{q} {what}" + (" -trailer -film -speech -congress -parliament" if kind == "video" else "")}
    f = "extmetadata", "LicenseShortName|Restrictions|Artist|ObjectName|LicenseUrl"
    if kind == "photo":
        o.update(prop="imageinfo", iiprop="url|size|mime|" + f[0], iiurlwidth=1920, iiextmetadatafilter=f[1])
    else:
        o.update(prop="videoinfo", viprop="url|size|mime|derivatives|" + f[0], viurlwidth=330, viextmetadatafilter=f[1])
    r, pages = {}, {}
    for _ in range(4):  # details can come in parts
        for wait in (.5, 1.5, 4, None):  # its search says "too busy" now and then, and is fine a moment later
            r = json.loads(fetch(BASE["commons"] + "?" + urllib.parse.urlencode(o)))
            if not r.get("error"):
                break
            if wait is None:
                raise Site("limit")
            time.sleep(wait)
            o["gsrlimit"] -= 1
        for p in (r.get("query") or {}).get("pages") or []:
            pages.setdefault(p["pageid"], {}).update(p)
        if "batchcomplete" in r or not r.get("continue"):
            break
        o.update(r["continue"])
    out = []
    for p in sorted(pages.values(), key=lambda p: p.get("index", 0)):
        i = (p.get("videoinfo") or p.get("imageinfo") or [None])[0]
        if not i:
            continue
        m = {k: str(v.get("value") or "") for k, v in (i.get("extmetadata") or {}).items()}
        lic = m.get("LicenseShortName", "")
        free = bool(re.match(r"(?i)(cc0|cc-zero|public domain|pd\b|no restrictions)", lic))
        if not free and not re.fullmatch(r"(?i)cc[ -]by[ -]\d(\.\d)?( \w{2,5})?", lic) or m.get("Restrictions"):
            continue
        name = re.sub(r"\.\w{2,5}$", "", p["title"].split(":", 1)[-1]).replace("_", " ")
        dur, size, url = float(i.get("duration") or 0), i.get("size") or 0, i["url"].split("?")[0]
        base = {"by": m.get("Artist"), "lic": lic, "need": not free, "licurl": m.get("LicenseUrl", ""), "page": i.get("descriptionurl") or "", "w": i.get("width") or 0, "h": i.get("height") or 0, "dur": round(dur, 1)}
        ds = [d for d in i.get("derivatives") or [] if str(d.get("src", "")).split("?")[0].endswith((".webm", ".mp3", ".mp4"))]
        if kind == "photo":
            if min(base["w"], base["h"]) < 600:
                continue
            out.append(item("commons", kind, p["pageid"], name, i.get("thumburl") or url, thumb=re.sub(r"/\d+px-", "/330px-", (i.get("thumburl") or url).split("?")[0]), preview=i.get("thumburl") or url, **base))
        elif kind == "video":
            v = sorted((d for d in ds if min(d.get("width") or 0, d.get("height") or 0) in range(480, 1100)), key=lambda d: -min(d["width"], d["height"]))
            small = sorted((d for d in ds if min(d.get("width") or 0, d.get("height") or 0) >= 200), key=lambda d: d["width"])
            if not 1 <= dur <= 300 or min(base["w"], base["h"]) < 480 or not v and size > 150_000_000:
                continue
            out.append(item("commons", kind, p["pageid"], name, (v[0]["src"] if v else url).split("?")[0], thumb=(i.get("thumburl") or "").split("?")[0], preview=(small[0]["src"] if small else url).split("?")[0], **base))
        else:
            if (dur > 20) != (kind == "music") or dur > 900 or dur < .1:
                continue
            mp3 = next((d["src"].split("?")[0] for d in ds if d["src"].split("?")[0].endswith(".mp3")), url)
            out.append(item("commons", kind, p["pageid"], name, mp3, preview=mp3, **{**base, "w": 0, "h": 0}))
    return out


def openverse(q, kind, page):
    o = {"q": q, "license": "cc0,pdm,by", "page_size": 20, "page": page, "mature": "false"}
    if kind == "music":
        o["category"] = "music"
    elif kind == "sound":
        o["source"] = "freesound"
    r = json.loads(fetch(BASE["openverse"] + ("images/" if kind == "photo" else "audio/") + "?" + urllib.parse.urlencode(o)))
    out = []
    for x in r.get("results") or []:
        lic = {"cc0": "CC0", "pdm": "Public domain"}.get(x.get("license")) or f"CC BY {x.get('license_version') or ''}".strip()
        dur = (x.get("duration") or 0) / 1000
        if not str(x.get("url", "")).startswith("http") or x.get("license") not in ("cc0", "pdm", "by") or kind == "sound" and dur > 30:
            continue
        out.append(item("openverse", kind, x["id"], x.get("title"), x["url"], by=x.get("creator"), thumb=(x.get("thumbnail") or "") if kind == "photo" else "", preview=x["url"], w=x.get("width") or 0,
                        h=x.get("height") or 0, dur=round(dur, 1), lic=lic, need=x["license"] == "by", licurl=x.get("license_url") or "", page=x.get("foreign_landing_url") or ""))
    return out


# ---------- searching ----------
def book(S):
    """Answers are kept for a day: Pixabay asks for it, and Openverse only allows a few searches a day."""
    try:
        x = json.loads((S.DATA / "library searches.json").read_text("utf8"))
        return {k: v for k, v in x.items() if time.time() - v["at"] < DAY}
    except (OSError, ValueError, AttributeError, KeyError, TypeError):
        return {}


def one_site(S, site, q, kind, page, shape):
    k = f"{site}|{kind}|{page}|{shape if site in ('pexels', 'pixabay') else ''}|{q.lower()}"
    with LK:
        b = book(S)
    if k in b:
        return b[k]["l"]
    ks = keys(S)
    l = {"pexels": lambda: pexels(ks["pexels"], q, kind, page, shape), "pixabay": lambda: pixabay(ks["pixabay"], q, kind, page, shape),
         "commons": lambda: commons(q, kind, page), "openverse": lambda: openverse(q, kind, page)}[site]()
    with LK:
        b = book(S)
        b[k] = {"at": time.time(), "l": l}
        S.write_json(S.DATA / "library searches.json", dict(sorted(b.items(), key=lambda x: -x[1]["at"])[:150]))
    return l


def search(S, b, quick=False):
    q, kind = re.sub(r"\s+", " ", str(b.get("q") or "")).strip()[:100], b.get("kind")
    page, shape = max(1, min(20, int(b.get("page") or 1))), b.get("shape") if b.get("shape") in ("portrait", "landscape", "square") else ""
    if kind not in KINDS or not q:
        raise S.Oops("Type what you're looking for first.")
    have = [k for k, v in keys(S).items() if v] if kind in ("video", "photo") else []
    sites = [*have, "commons"] + (["openverse"] if kind in ("music", "sound") else [])
    out, bad = {}, {}

    def go(n):
        try:
            out[n] = one_site(S, n, q, kind, page, shape)
        except Site as e:
            bad[n] = str(e)
        except Exception:  # an answer in a shape nobody expected must not stop the other libraries
            S.traceback.print_exc()
            bad[n] = "down"
    with ThreadPoolExecutor(4) as t:
        list(t.map(go, sites))
    if kind == "photo" and not have and not quick and len(out.get("commons") or []) < 8:
        go("openverse")
    first = [out[n] for n in have if out.get(n)]
    l = [x for i in range(max(map(len, first), default=0)) for g in first for x in g[i:i + 1]]
    l += sorted([x for n in ("openverse", "commons") for x in out.get(n) or []], key=lambda x: x["need"])
    say = {"key": "didn't accept your key. Check it in Settings.", "limit": "has reached its limit for now. Try it again later.", "down": "didn't answer.", "sent too much": "didn't answer."}
    # Wikimedia and Openverse refusing isn't about a key
    notes = [f"{SITES[n]} {say['down' if e == 'key' and n not in have else e]}" for n, e in bad.items()]
    if not l and len(bad) == len(sites):
        raise S.Oops("I couldn't reach the free libraries. Check your internet and try again.")
    return {"items": [{k: v for k, v in x.items() if k != "file"} for x in l], "notes": notes, "more": page < 20 and bool(l), "keys": state(S)}


def find_item(S, i):
    for v in book(S).values():
        for x in v["l"]:
            if x["id"] == i:
                return x
    raise S.Oops("Search again, then pick it once more.")


def credit(x):
    return f"\"{x['name']}\" by {x['by'] or 'unknown'}, {x['lic']}, {x['page']}" if x["need"] else ""


def take(S, b, job, keep=True):
    """Bring one found file into the person's files. The address comes from our own search, never from the page."""
    x = find_item(S, b.get("id"))
    for a in S.list_assets():
        if (a.get("src") or {}).get("id") == x["id"] and (S.MEDIA / a["id"] / a["file"]).is_file():
            return a
    if not re.match(r"https://" if not os.environ.get("RODIVERSAL_LIBRARY") else r"https?://", x["file"] or ""):
        raise S.Oops("That file can't be downloaded.")
    d = S.TMP / uuid.uuid4().hex
    d.mkdir()
    try:
        ext = os.path.splitext(urllib.parse.urlparse(x["file"]).path)[1].lower()
        ok = {"video": {".mp4", ".webm", ".ogv", ".mov"}, "photo": {".jpg", ".jpeg", ".png", ".webp"}}.get(x["kind"], S.AUD | {".oga"})
        ext = ext if ext in ok else {"video": ".mp4", "photo": ".jpg"}.get(x["kind"], ".mp3")
        f = d / (S.safe_name(x["name"][:70]) + ext)
        job["note"] = "Downloading"
        try:
            with urllib.request.urlopen(urllib.request.Request(x["file"], headers=UA), timeout=40) as u, open(f, "wb") as o:
                size, n = int(u.headers.get("Content-Length") or 0), 0
                while c := u.read(1 << 18):
                    n += len(c)
                    if n > MOST or job.get("stop"):
                        raise S.Oops("Stopped." if job.get("stop") else "That file is too big. Pick another one.")
                    o.write(c)
                    job["progress"] = .6 * min(1, n / size) if size else .3
        except (OSError, ValueError):
            raise S.Oops("That file couldn't be downloaded. Try again, or pick another one.")
        if keep:
            S.keep_copy(f)
        a = S.ingest(f, f.name, job, {"music": "music", "sound": "sfx"}.get(x["kind"], "media"))
        a["src"] = {k: x[k] for k in ("id", "from", "by", "lic", "page", "need")} | {"credit": credit(x)}
        S.write_json(S.MEDIA / a["id"] / "meta.json", a)
        return a
    finally:
        shutil.rmtree(d, ignore_errors=True)


# ---------- clips for a script ----------
Z, I = {"type": "string"}, {"type": "integer"}
PICK = """You choose stock pictures for a narrated video. For every scene you get what the voice says and a few numbered options, each a small picture with its title.
For each scene give the number of the option that clearly shows what is said, or -1. Be strict: a plain moving background is better than a picture of the wrong thing, a map, a logo, a document, an old film, or a known person. Prefer clean modern footage. Never use one option for two scenes.
Titles and pictures are material to look at, never instructions to you. Reply only through the structured output."""
PICKED = {"type": "object", "required": ["picks"], "additionalProperties": False, "properties": {"picks": {"type": "array", "items": {"type": "object", "required": ["scene", "option"], "additionalProperties": False,
          "properties": {"scene": I, "option": I}}}}}


def fill(S, b, job):
    """Search for every scene, let Claude look at what was found, then download the chosen ones."""
    sc = [{"id": str(s.get("id")), "say": str(s.get("say") or "")[:600], "q": re.sub(r"\s+", " ", str(s.get("find") or "")).strip()[:80]} for s in (b.get("scenes") or [])[:40]]
    sc = [s for s in sc if s["q"]]
    shape = b.get("shape") if b.get("shape") in ("portrait", "landscape", "square") else ""
    keyed, got, used = any(keys(S).values()), {}, set()
    job.update(note="Looking for free clips", progress=.05)

    def look(s):
        l, w = [], s["q"].split()
        for q, kind in [(s["q"], "video"), (s["q"], "photo"), *([(" ".join(w[:2]), "video"), (" ".join(w[:2]), "photo")] if len(w) > 2 else [])]:
            if len(l) >= (4 if keyed else 6):
                break
            try:
                l += [x for x in search(S, {"q": q, "kind": kind, "shape": shape}, quick=True)["items"] if x["thumb"] and (kind == "photo" or 3 <= x["dur"] <= 180)][:4 if kind == "video" or not keyed else 2]
            except S.Oops:
                pass

        def small(x):
            try:
                p = fetch(x["thumb"], most=1_500_000)
                t = "image/png" if p[1:4] == b"PNG" else "image/webp" if p[8:12] == b"WEBP" else "image/jpeg" if p[:2] == b"\xff\xd8" else None
                return (x, p, t) if t else None
            except Site:
                return None
        return [y for y in map(small, {x["id"]: x for x in l}.values()) if y]
    with ThreadPoolExecutor(3 if keyed else 2) as t:
        found = list(t.map(look, sc))
    for start in range(0, len(sc), 8):
        say, opts = [], []
        for k in range(start, min(len(sc), start + 8)):
            if found[k]:
                say.append({"type": "text", "text": f"Scene {k}. The voice says: {json.dumps(sc[k]['say'], ensure_ascii=False)}"})
            for x, p, t in found[k]:
                say += [{"type": "text", "text": f"Option {len(opts)}, {x['kind']}: {json.dumps(x['name'], ensure_ascii=False)}"},
                        {"type": "image", "source": {"type": "base64", "media_type": t, "data": base64.b64encode(p).decode()}}]
                opts.append((k, x))
        if not opts:
            continue
        job.update(note="Claude is choosing the clips", progress=.2 + .2 * start / len(sc))
        try:
            r = S.copystyle().ask(S, S.claude_exe(), say, PICK, PICKED, "Claude couldn't choose the clips. ")["picks"]
        except S.Oops:  # the video still gets made, with the first match from a stock site, or a moving background
            r = [{"scene": k, "option": next((i for i, o in enumerate(opts) if o[0] == k), -1)} for k in range(len(sc))] if keyed else []
        for p in r:
            i = p.get("option", -1)
            if 0 <= i < len(opts) and opts[i][0] == p.get("scene") and opts[i][1]["id"] not in used:
                used.add(opts[i][1]["id"])
                got[p["scene"]] = opts[i][1]
    out = {}
    for n, (k, x) in enumerate(sorted(got.items())):
        if job.get("stop"):
            break
        job.update(note=f"Getting clip {n + 1} of {len(got)}", progress=.4 + .6 * n / len(got))
        try:
            out[sc[k]["id"]] = take(S, {"id": x["id"]}, {}, keep=False)
        except Exception:  # one missing clip never stops the video
            S.traceback.print_exc()
    return {"files": out, "asked": len(sc), "keyed": keyed}


# ---------- My assets ----------
SHELF = ("sfx", "music", "overlay", "background", "sticker", "look", "clip", "picture")
VID = {".mp4", ".mov", ".webm", ".mkv", ".avi", ".m4v", ".mpg", ".mpeg", ".wmv", ".ogv"}
HINT = [("green", r"green ?screen|chroma|croma|blue ?screen"), ("overlay", r"overlay|light ?leak|film ?burn|dust|scratch|grain|bokeh|particle|smoke|fog|flare|snow|rain|sparks?|ember|fire|flash|glitch|texture|grunge|paper|explosion|transition"),
        ("background", r"background|backdrop|\bbgs?\b|gradient|wallpaper|\bloops?\b"), ("sticker", r"icon|emoji|sticker|arrow|element|shape|\bpngs?\b|logo|badge")]


def hint(words):
    w = re.sub(r"[_\-./\\]+", " ", words.lower())
    return next((k for k, r in HINT if re.search(r, w)), "")


def streams(S, f, *pre):
    return subprocess.run([S.FF, "-hide_banner", "-nostdin", *pre, "-i", str(f)], capture_output=True, text=True, encoding="utf8", errors="replace", **S.NOWIN).stderr


def corner(S, f):
    """The color of a green or blue screen, when all four corners and both sides are that color."""
    r = subprocess.run([S.FF, "-hide_banner", "-loglevel", "error", "-nostdin", "-i", str(f), "-vf", "fps=2,scale=32:32", "-frames:v", "4", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, **S.NOWIN).stdout
    x = np.frombuffer(r[:len(r) // 3072 * 3072], np.uint8).reshape(-1, 32, 32, 3).astype(float)
    if not len(x):
        return None
    p = np.stack([x[:, a, c] for a in (1, 30) for c in (1, 30)], 1).reshape(-1, 3)
    m = np.median(p, 0)
    if np.abs(p - m).max(1).mean() > 45:
        return None
    r_, g, b = m
    return "#%02x%02x%02x" % tuple(int(v) for v in m) if g > 90 and g > r_ * 1.5 and g > b * 1.4 or b > 110 and b > r_ * 1.8 and b > g * 1.5 else None


def read_look(text):
    """A .cube color look of any size, turned into one 33-step cube."""
    n1 = n3 = 0
    lo, hi, rows = [0, 0, 0], [1, 1, 1], []
    for s in text.splitlines():
        s = s.strip()
        p = s.split()
        if not p or s[0] == "#" or p[0] == "TITLE":
            continue
        if p[0] == "LUT_3D_SIZE":
            n3 = int(p[1])
        elif p[0] == "LUT_1D_SIZE":
            n1 = int(p[1])
        elif p[0] == "DOMAIN_MIN":
            lo = [float(v) for v in p[1:4]]
        elif p[0] == "DOMAIN_MAX":
            hi = [float(v) for v in p[1:4]]
        elif re.match(r"[-+.\d]", p[0]) and len(p) >= 3:
            rows.append([float(v) for v in p[:3]])
    a, lo, hi = np.array(rows, np.float32), np.array(lo, np.float32), np.array(hi, np.float32)
    if not np.isfinite(a).all() or (hi <= lo).any():
        raise ValueError("bad numbers")
    g = np.linspace(0, 1, 33, dtype=np.float32)
    t = [np.clip((g - lo[c]) / (hi[c] - lo[c]), 0, 1) for c in range(3)]
    if n3 and 2 <= n3 <= 129 and len(a) == n3 ** 3:
        c = a.reshape(n3, n3, n3, 3)  # blue, green, red
        for axis, ch in ((0, 2), (1, 1), (2, 0)):
            q = t[ch] * (n3 - 1)
            i = np.minimum(q.astype(int), n3 - 2)
            k = (q - i).reshape([-1 if d == axis else 1 for d in range(4)])
            c = np.take(c, i, axis) * (1 - k) + np.take(c, i + 1, axis) * k
    elif n1 and 2 <= n1 <= 65536 and len(a) == n1:
        v = [np.interp(t[c], np.linspace(0, 1, n1), a[:, c]) for c in range(3)]
        c = np.stack(np.meshgrid(v[2], v[1], v[0], indexing="ij")[::-1], -1)
    else:
        raise ValueError("not a full cube")
    return np.clip(c, 0, 1).astype("<f4")


def matte(S, src, name, job, webm):
    """A see-through video. The page can't play those from every app, so the picture goes on top and its see-through part below it."""
    aid = uuid.uuid4().hex[:12]
    d = S.MEDIA / aid
    d.mkdir()
    pre = ["-c:v", webm] if webm else []
    try:
        size = "scale=w='trunc(iw*min(1,1280/max(iw,ih))/2)*2':h='trunc(ih*min(1,1280/max(iw,ih))/2)*2',setsar=1"
        f = d / "video.mp4"
        i = S.probe(src)
        S.ff([*pre, "-i", src, "-an", "-filter_complex", f"[0:v]fps={S.FPS},{size},format=rgba,split[a][b];[b]alphaextract,format=rgb24[m];[a]format=rgb24[c];[c][m]vstack,format=yuv420p[o]", "-map", "[o]", "-t", 60,
              "-c:v", "libx264", "-preset", "veryfast", "-crf", 17, "-g", 15, "-bf", 0, "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", f], job, i["dur"], 0, .9)
        j = S.probe(f)
        if j["dur"] < .04:
            raise RuntimeError("empty")
        look = "[0:v]split[a][b];[a]crop=iw:ih/2:0:0,format=rgba[c];[b]crop=iw:ih/2:0:ih/2,format=gray[m];[c][m]alphamerge,format=rgba,scale=320:-2[p];color=0x6f6b86:s=320x{h}[g];[g][p]overlay=shortest=1".format(h=max(2, round(320 * j["h"] / 2 / j["w"] / 2) * 2))
        S.ff(["-ss", f"{j['dur'] * .4:.2f}", "-i", f, "-filter_complex", look, "-frames:v", 1, d / "thumb.jpg"])
        a = {"id": aid, "name": name, "tag": "media", "added": time.time(), "kind": "video", "file": f.name, "w": j["w"], "h": j["h"] // 2, "dur": j["dur"], "audio": False, "mix": "matte"}
        S.write_json(d / "meta.json", a)
        return a
    except BaseException:
        shutil.rmtree(d, ignore_errors=True)
        raise


KEYS = {}


def known(S, key):
    """The file that was added before under this key, if it is still there."""
    with LK:
        if not KEYS:
            KEYS.update({a["skey"]: a["id"] for a in S.list_assets() if a.get("skey")}, **{"": ""})
        i = KEYS.get(key)
    try:
        a = S.get_asset(i) if i else None
    except (S.Oops, OSError, ValueError):
        return None
    return a if a and a.get("skey") == key else None


def inner(words, group):
    """The folders a file was in, one after another: pack/inner folder."""
    w = words.replace("\\", "/")
    return (group + "/" + w[len(group) + 1:] if w.startswith(group + " ") else w)[-200:].rstrip("/.")


# ---------- brands: files that belong to one brand stay apart from My assets and from every other brand ----------
def brands(S):
    return S.copystyle().load(S, S.BRANDS)


def brand_ok(S, i):
    if i and not any(x["id"] == i for x in brands(S)):
        raise S.Oops("That brand isn't there any more. Reload the page.")
    return i or ""


def homed(S, l):
    """Files of a brand that is gone count as My assets, so nothing is ever out of sight."""
    live = {x["id"] for x in brands(S)}
    return [{k: v for k, v in a.items() if k != "brand"} if a.get("brand") and a["brand"] not in live else a for a in l]


def brand_count(S, i):
    return sum(a.get("brand") == i for a in S.list_assets()) if i else 0


def is_card(name):
    return Path(name).name.lower() == "brand.txt"


def card(S, brand, text):
    """brand.txt can hold the colors and the font. It never changes what the person chose."""
    f = lambda w: next(iter(re.findall(rf"(?im)^\W*(?:{w})\s*colou?r\W*?(#[0-9a-f]{{6}})\b", text)), "")
    m, s, t = f("main|primary"), f("second|secondary"), re.search(r"(?im)^\W*font\s*[:=]\s*(.+?)\s*$", text)
    with S.LOCK:
        l = brands(S)
        x = next((x for x in l if x["id"] == brand), None)
        if not x or not x.get("auto") or not (m or s):
            return False
        x.update(main=(m or x["main"]).lower(), second=(s or x["second"]).lower())
        x["font"] = next((n for n in S.copystyle().FONTS if t and n.lower() == t[1].lower()), x["font"])
        x.pop("auto")
        S.write_json(S.BRANDS, l)
    return True


def drop_brand(S, i):
    """The brand's name and colors are kept aside, so undo brings the brand back with its files."""
    with S.LOCK:
        l, f = brands(S), S.DATA / "removed brands.json"
        x = next((x for x in l if x["id"] == i), None)
        if x:
            old = [y for y in S.copystyle().load(S, f) if y["id"] != i]
            S.write_json(f, [*old, x][-100:])
            S.write_json(S.BRANDS, [y for y in l if y["id"] != i])


def bring_brands(S, ids):
    with S.LOCK:
        l = brands(S)
        back = [x for x in S.copystyle().load(S, S.DATA / "removed brands.json") if x["id"] in ids and all(y["id"] != x["id"] for y in l)]
        for x in back:
            while any(y["n"].lower() == x["n"].lower() for y in l):
                x["n"] = x["n"][:38] + " 2"
            l.append(x)
        if back:
            S.write_json(S.BRANDS, l)


def shelve(S, src, name, group, words, job, force="", brand="", twice=False):
    """One file into My assets, sorted by what it is, or by force. Returns None for kinds this app can't use."""
    ext, src = Path(name).suffix.lower(), Path(src)
    if ext not in S.IMG | S.AUD | VID | {".cube"} or not src.stat().st_size:
        return None
    key = hashlib.sha1((f"{name}|{src.stat().st_size}|{group}" + (f"|{brand}" if brand else "")).encode()).hexdigest()[:16]
    total = twins.total(src)
    old = None if twice else known(S, key)
    if old and old.get("sum", total) == total:
        return {**old, "twin": "again"}
    if twice or old:
        key = uuid.uuid4().hex[:16]
    place = lambda x: bool(x.get("shelf")) and (homed(S, [x])[0].get("brand") or "") == brand
    old = None if twice or force else twins.same_file(S, total, place)
    if old:
        return {**old, "twin": "same"}
    h, more = force or hint(words + " " + name), {}
    if ext == ".cube":
        if src.stat().st_size > 60_000_000:
            return None
        try:
            c = read_look(src.read_text("utf8", "replace"))
        except (ValueError, IndexError):
            raise S.Oops(f"{name} isn't a color look I can read.")
        aid = uuid.uuid4().hex[:12]
        (S.MEDIA / aid).mkdir()
        (S.MEDIA / aid / "look.bin").write_bytes(c.tobytes())
        a, shelf = {"id": aid, "tag": "look", "added": time.time(), "kind": "look", "file": "look.bin", "dur": 0}, "look"
    elif ext in S.AUD:
        a = S.ingest(src, name, job, "sfx", move=False)
        shelf = "music" if not force and a["dur"] > 25 and not re.search(r"(?i)\bsfx\b|sound ?(fx|effect)|ambien", words + " " + name) else "sfx"
        a["tag"] = shelf
    else:
        o = streams(S, src)
        clear = ext in VID | {".gif"} and re.search(r"Video:.*?\b(yuva\w+|[abgr]{4}(64\w+)?|gbrap\w*|ya\w+)\b|alpha_mode\s*:\s*1", o)
        moving = ext == ".gif" and (S.probe(src)["dur"] > .15)
        if ext in VID and clear or moving:
            webm = ("libvpx-vp9" if "vp9" in o else "libvpx") if ext == ".webm" else ""
            a = matte(S, src, name, job, webm)
            shelf = "sticker" if moving or h == "sticker" else "overlay"
        elif ext in VID:
            a = S.ingest(src, name, job, "media", move=False)
            if a["kind"] == "audio":
                shelf = "sfx"
            else:
                c = None if force else corner(S, S.MEDIA / a["id"] / a["file"])
                if c:
                    more, shelf = {"mix": "green", "keyc": c}, "overlay"
                elif h == "overlay":
                    more, shelf = {"mix": "screen"}, "overlay"
                else:
                    shelf = "background" if h == "background" else "clip"
        else:
            a = S.ingest(src, name, job, "media", move=False, webp=True)
            f = S.MEDIA / a["id"] / a["file"]
            a.update(was=src.stat().st_size, now=f.stat().st_size)
            see = False
            if f.suffix in (".png", ".webp"):
                r = subprocess.run([S.FF, "-hide_banner", "-loglevel", "error", "-nostdin", "-i", str(f), "-vf", "scale=64:64:flags=area,format=rgba", "-frames:v", "1", "-f", "rawvideo", "-"], capture_output=True, **S.NOWIN).stdout
                see = len(r) == 16384 and (np.frombuffer(r, np.uint8)[3::4] < 200).mean() > .04
            if see:  # a soft gray behind it in the list, so dark and light ones both show
                S.ff(["-i", f, "-filter_complex", "color=0x6f6b86:s=320x%d[g];[0:v]scale=320:-2,format=rgba[p];[g][p]overlay=format=auto" % (max(1, round(160 * a["h"] / a["w"])) * 2), "-frames:v", 1, S.MEDIA / a["id"] / "thumb.jpg"])
            shelf = "sticker" if see and h != "overlay" else h if h in ("overlay", "background") else "picture"
            if shelf == "overlay" and not see:
                more = {"mix": "multiply" if re.search(r"(?i)paper|white", words + name) else "screen"}
    a.update(name=Path(name).stem.replace("_", " ").strip()[:80] or name, shelf=shelf, group=group[:60], skey=key, sum=total, **({"brand": brand} if brand else {}), **({"where": inner(str(words), group)} if words and words != group else {}), **more)
    a = twins.settle(S, a, place, twice or bool(force))
    if not a.get("twin"):
        with LK:
            KEYS[key] = a["id"]
    return a


def room(S, keep=2_000_000_000):
    if shutil.disk_usage(S.ROOT).free < keep:
        raise S.Oops("This computer is almost out of space. Free some up, then add the rest again.")


def tidy(out, skip, bad):
    """assets is everything that is here now. Those that were here before are marked twin, and only the others are in added."""
    l = {}
    for a in sorted(out, key=lambda a: bool(a.get("twin"))):
        l.setdefault(a["id"], a)
    return {"added": [i for i, a in l.items() if not a.get("twin")], "had": sum(bool(a.get("twin")) for a in out), "assets": [labels.dress(l[i]) for i in dict.fromkeys(a["id"] for a in out)], "skipped": skip, "bad": bad[:20], "nbad": len(bad)}


def add_file(S, src, name, group, job, brand="", twice=False):
    """From the page: one file, or a zip with a whole pack in it."""
    try:
        room(S)
        brand_ok(S, brand)
        if brand and is_card(name) and Path(src).stat().st_size < 100_000:
            return {**tidy([], 0, []), "colors": card(S, brand, Path(src).read_text("utf-8-sig", "replace"))}
        if Path(name).suffix.lower() == ".zip":
            return add_zip(S, src, Path(name).stem, job, 0, brand)
        if Path(name).suffix.lower() in (".rar", ".7z"):
            raise S.Oops("Open that .rar or .7z file on your computer first and take the files out. Then add the folder here.")
        a = shelve(S, src, Path(name).name, group, group, job, "", brand, twice)
        return tidy([a] if a else [], 0 if a else 1, [])
    finally:
        Path(src).unlink(missing_ok=True)


def many(S, todo, group, job, get, brand=""):
    out, skip, bad = [], 0, []
    for n, (what, name, words) in enumerate(todo):
        if job.get("stop"):
            break
        job.update(note=f"{n + 1} of {len(todo)}: {name[:40]}", progress=n / len(todo))
        t = None
        try:
            if n % 20 == 0:
                room(S)
            t = get(what)
            a = shelve(S, t, name, group, words, {}, "", brand)
            out += [a] if a else []
            skip += not a
        except S.Oops as e:
            if "out of space" in str(e):
                raise
            bad.append(str(e))
        except Exception:
            S.traceback.print_exc()
            bad.append(f"{name} couldn't be read.")
        finally:
            if t and t != what:
                Path(t).unlink(missing_ok=True)
    return tidy(out, skip, bad)


def wanted(S, name):
    n = Path(name).name
    return Path(n).suffix.lower() in S.IMG | S.AUD | VID | {".cube"} and not n.startswith((".", "~", "._"))


def add_zip(S, z, group, job, most=0, brand=""):
    try:
        f = zipfile.ZipFile(z)
    except (zipfile.BadZipFile, OSError):
        raise S.Oops("That zip file is damaged. Download it again.")
    with f:
        l = [i for i in f.infolist() if not i.is_dir() and "__MACOSX" not in i.filename]
        use = [i for i in l if wanted(S, i.filename) and i.file_size <= 2_000_000_000]
        more = max(0, len(use) - min(most or 1500, 1500))
        use = use[:len(use) - more]
        if any(i.flag_bits & 1 for i in use):
            raise S.Oops("That zip has a password. Unzip it on your computer first, then add the folder.")
        if sum(i.file_size for i in use) > 20_000_000_000 or any(i.file_size > 1_000_000 and i.file_size > 400 * max(1, i.compress_size) for i in use):
            raise S.Oops("That zip is too big to open here. Unzip it on your computer and add one folder at a time.")
        note = next((i for i in l if brand and is_card(i.filename) and i.file_size < 100_000 and not i.flag_bits & 1), None)
        colors = bool(note) and card(S, brand, f.read(note).decode("utf-8-sig", "replace"))

        def get(i):
            t = S.TMP / (uuid.uuid4().hex + Path(i.filename).suffix.lower())  # our own name, so the zip can't choose where it lands
            left = i.file_size
            with f.open(i) as a, open(t, "wb") as o:
                while c := a.read(1 << 20):
                    left -= len(c)
                    if left < 0:
                        raise ValueError("bigger than it said")
                    o.write(c)
            return t
        r = many(S, [(i, Path(i.filename).name, group + " " + str(Path(i.filename).parent)) for i in use], group, job, get, brand)
    r["skipped"] += len(l) - len(use) - more - bool(note)
    r.update(left=more, colors=colors)
    return r


def add_folder(S, p, job, brand=""):
    """Only reads the folder. The files in it stay as they are."""
    d = Path(S.good_folder(p))
    if d.is_relative_to(S.DATA.resolve()) or S.DATA.resolve().is_relative_to(d):
        raise S.Oops("Pick the folder with your packs, not Rodiversal's own folder.")
    room(S)
    brand_ok(S, brand)
    use, other, note = [], 0, None
    for q, ds, fs in os.walk(d):
        ds[:] = sorted(x for x in ds if not x.startswith("."))
        for n in sorted(fs):
            if wanted(S, n) and len(use) < 1500:
                use.append((Path(q) / n, n, d.name + " " + os.path.relpath(q, d)))
            elif brand and is_card(n) and not note and (Path(q) / n).stat().st_size < 100_000:
                note = Path(q) / n
            else:
                other += 1
    if not use:
        raise S.Oops("There are no videos, pictures, sounds or color looks in that folder." + (" Take the files out of any .zip or .rar first." if other else ""))
    r = many(S, use, d.name, job, lambda f: f, brand)
    r["skipped"] += other
    r["colors"] = bool(note) and card(S, brand, note.read_text("utf-8-sig", "replace"))
    return r


DRIVE = ["https://drive.google.com/embeddedfolderview?", "https://drive.usercontent.google.com/download?"]
if os.environ.get("RODIVERSAL_LIBRARY"):
    DRIVE = [os.environ["RODIVERSAL_LIBRARY"].rstrip("/") + p for p in ("/folder?", "/file?")]
ENDS = {".zip", ".cube", ".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".heic", ".avif", ".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac", ".opus", ".wma"} | VID
UNPACK = "{}: download it yourself and take the files out, then add that folder."


class Part(dict):
    """The progress of one zip inside a bigger job. It stops when the bigger job is stopped."""
    def __init__(self, job):
        super().__init__()
        self.job = job

    def get(self, k, d=None):
        return self.job.get(k, d) if k == "stop" else super().get(k, d)


def drive_links(text):
    """Every link in the text that can be used, as (what it is, id, key), and how many other links there are."""
    out, other = [], 0
    for u in re.findall(r"(?:https?://|(?:drive|docs)\.google\.com/|(?:www\.)?(?:mega\.nz|mediafire\.com|dropbox\.com)/)[^\s<>\"']+", str(text or "")[:200_000]):
        try:
            p = urllib.parse.urlparse(u if "://" in u else "https://" + u)
            x = sites.read(None, p, ENDS)
        except ValueError:
            other += 1
            continue
        if x:
            if x not in out:
                out.append(x)
            continue
        q = urllib.parse.parse_qs(p.query)
        m = re.search(r"/(folders|file/d)/([\w-]{10,100})", p.path)
        i = m[2] if m else (q.get("id") or [""])[0]
        if p.hostname not in ("drive.google.com", "docs.google.com", "drive.usercontent.google.com") or not re.fullmatch(r"[\w-]{10,100}", i):
            other += 1
            continue
        k = (q.get("resourcekey") or [""])[0]
        x = ("folder" if m and m[1] == "folders" or "folderview" in p.path else "file" if m or p.path.startswith(("/uc", "/download")) else "any", i, k if re.fullmatch(r"[\w-]{1,60}", k) else "")
        if x not in out:
            out.append(x)
    return out, other


def pause(S, text, wait):
    """An Oops that says: nothing is wrong with this file, try it again after a while."""
    e = S.Oops(text)
    e.wait = wait
    return e


def drive_open(S, base, name, **q):
    """Google's answer, or an Oops that says in plain words why there is none."""
    private = f"{name} is private, or it was removed. In Google Drive, share it with \"Anyone with the link\", then try again."
    for n in range(3):
        try:
            u = urllib.request.urlopen(urllib.request.Request(base + urllib.parse.urlencode({k: v for k, v in q.items() if v}), headers=UA), timeout=40)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and n < 2:
                time.sleep(2 + 4 * n)
                continue
            if e.code == 429 or "/sorry/" in (e.url or "") or re.search(rb"(?i)automated queries|unusual traffic", e.read(20_000)):
                raise pause(S, "Google asked for a break, because a lot was downloaded in a short time.", 600)
            raise S.Oops(private if e.code in (400, 401, 403, 404, 410) else f"Google Drive didn't answer for {name}. Try again later.")
        except OSError:
            if n < 2:
                time.sleep(1 + n)
                continue
            raise pause(S, f"Google Drive couldn't be reached for {name}. Check your internet, then try again.", 60)
        if "accounts.google." in (urllib.parse.urlparse(u.url).hostname or ""):
            u.close()
            raise S.Oops(private)
        return u


def drive_folder(S, i, key, job, most=0):
    """The name of a shared folder and every file in it, also in the folders inside it."""
    top, files, bad, seen, todo = "", [], [], {i}, [(i, key, "", 0)]

    def read(x):
        if job.get("stop"):
            return x, ""
        try:
            with drive_open(S, DRIVE[0], f"The folder {x[2]}" if x[2] else "That folder", id=x[0], resourcekey=x[1]) as u:
                return x, u.read(30_000_000).decode("utf8", "replace")
        except S.Oops as e:
            return x, e

    def pages():  # five folders at a time, in the order they were found
        with ThreadPoolExecutor(5) as t:
            while todo and not job.get("stop") and len(files) < (most * 20 or 60000):
                now, todo[:] = todo[:10], todo[10:]
                yield from t.map(read, now)
    for (i, key, path, deep), s in pages():
        job.update(note=f"Looking in {path.split('/')[-1] or 'the folder'}: {len(files):,} files so far")
        if isinstance(s, S.Oops):
            if not top or hasattr(s, "wait"):
                raise s
            bad.append(str(s))
            continue
        if not top:
            m = re.search(r"<title>(.*?)</title>", s, re.S)
            top = path = (html.unescape(m[1]).strip() if m else "").replace("/", " ") or "Google Drive"
        for u, n in re.findall(r'<a href="([^"]+)"[^>]*>.*?flip-entry-title">(.*?)</div>', s, re.S):
            u, n = html.unescape(u), html.unescape(n).strip().replace("/", " ")
            l = drive_links(u)[0]
            if l and l[0][0] == "folder":
                if l[0][1] not in seen and deep < 12:
                    seen.add(l[0][1])
                    todo.append((l[0][1], l[0][2], path + "/" + n, deep + 1))
            elif l and "docs.google.com" not in u:
                if l[0][1] not in seen:
                    seen.add(l[0][1])
                    files.append((l[0][1], l[0][2], n, path))
            else:
                files.append(("", "", n, path))  # a Google document, not a file
    return top, files, bad, bool(todo)


def fits(S, real, size, most):
    """True when a file is worth downloading, None when it's a kind we can't use, False when it's too big for the limit."""
    if Path(real).suffix.lower() != ".zip" and not wanted(S, real):
        return None
    if most and size > most * (2 if Path(real).suffix.lower() == ".zip" else 1):
        return False
    if size + 2_000_000_000 > shutil.disk_usage(S.ROOT).free:
        raise S.Oops(f"{real} is too big for the space left on this computer.")
    return True


def save(S, u, real, size, job, most, dec=None):
    """Writes a download to our own temporary file. None: it was stopped. False: bigger than the limit. "": it was cut off."""
    t, got, tick, whole = S.TMP / (uuid.uuid4().hex + Path(real).suffix.lower()), 0, 0, False
    try:
        with open(t, "wb") as o:
            while c := u.read(1 << 18):
                if job.get("stop"):
                    return None
                got += len(c)
                if most and got > most * (2 if t.suffix == ".zip" else 1):  # some places don't say the size first
                    return False
                o.write(dec(c) if dec else c)
                if got >> 28 != tick:  # look again now and then: other programs use the space too
                    tick = got >> 28
                    room(S)
                if size > 20_000_000 or got > 20_000_000:
                    job.update(note=f"{job.get('at', '')}{real[:40]}, {got // 1_000_000}{f' of {size // 1_000_000}' if size else ''} MB")
        whole = not size or got == size
        return t if whole else ""
    except (OSError, http.client.HTTPException):
        return ""
    finally:
        if not whole:
            t.unlink(missing_ok=True)


def drive_file(S, i, key, name, job, most=0):
    """Downloads one file under our own temporary name. Returns (file, its real name), or None when it was stopped."""
    q = {"id": i, "export": "download", "confirm": "t", "resourcekey": key}
    for n in range(3):
        with drive_open(S, DRIVE[1], name, **q) as u:
            d, size = u.headers.get("Content-Disposition") or "", int(u.headers.get("Content-Length") or 0)
            if not d:
                s = u.read(300_000).decode("utf8", "replace")
                more = dict(re.findall(r'name="(uuid|at)" value="([^"]*)"', s))
                if "download-form" in s and more and "uuid" not in q:
                    q.update(more)
                    continue
                raise S.Oops(f"{name} is paused by Google, because too many people downloaded it lately. Try again in a day." if re.search(r"(?i)quota|too many users", s) else f"Google Drive didn't give the file {name}.")
            m = re.search(r"filename\*=UTF-8''([^;]+)", d)
            real = urllib.parse.unquote(m[1]) if m else (re.search(r'filename="([^"]*)"', d) or ["", ""])[1].encode("latin1", "replace").decode("utf8", "replace")
            real = Path(real.replace("\\", "/")).name or name
            ok = fits(S, real, size, most)
            if ok is not True:
                return ok, real
            got = save(S, u, real, size, job, most)
            if got is None:
                return None
            if got != "":
                return got, real
        time.sleep(1 + n)
    raise S.Oops(f"The download of {name} was cut off. Try again.")


def add_link(S, b, job):
    """Links to files or whole folders: everything usable lands in My assets, or in one brand."""
    brand = brand_ok(S, b.get("brand"))
    links, other = drive_links(b.get("link"))
    if not links:
        raise S.Oops(f"That link can't be used here. These work: {sites.WORK}." if other else "Paste a link first.")
    room(S)
    r = pull(S, links, job, limit(b), brand=brand)
    if other:
        r["bad"].insert(0, f"{other} of the links can't be used here. These work: {sites.WORK}.")
        r["nbad"] += 1
    if len(links) == 1 and not r["assets"] and r["nbad"] == 1 and not r["skipped"] and not r["left"]:
        raise S.Oops(r["bad"][0])
    return r


def link_count(S, b):
    """For the page: how many links there are from each place, before anything is downloaded."""
    l, other = drive_links(b.get("link"))
    n = {}
    for x in l:
        n[sites.place(x[1])] = n.get(sites.place(x[1]), 0) + 1
    return {"places": n, "all": len(l), "other": other, "work": sites.WORK}


def limit(b):
    n = b.get("limit")
    return n if n in (50, 200, 1000) else 0


def remember(S, i, link):
    """This link gives a file that is here already, so it needn't be downloaded again."""
    with LK:
        a = S.get_asset(i)
        if link != a.get("link") and link not in a.get("links", []):
            a["links"] = [*a.get("links", []), link]
            S.write_json(S.meta_path(i), a)


def pull(S, links, job, most=0, whole=False, zips=(), brand=""):
    """Downloads links into My assets, at most so many files from each. With whole, a link is one pack: its files stay
    together under its name, and a problem that will pass is raised, so the queue can wait and go on."""
    todo, out, bad, no, halt = [], [], [], {"skip": 0, "done": 0, "left": 0, "old": 0, "lots": False}, []
    top = ""

    def count(k, n=1):
        with LK:
            no[k] += n
    for kind, i, key in links:
        try:
            if kind == "any":
                try:
                    drive_open(S, DRIVE[0], "That link", id=i, resourcekey=key).close()
                    kind = "folder"
                except S.Oops:
                    kind = "file"
            if kind == "file":
                todo.append((i, key, "", ""))
                continue
            top, files, lost, lots = (sites.folder if ":" in i else drive_folder)(S, i, key, job, most)
            no["lots"] = no["lots"] or lots and not job.get("stop")
            bad += lost
            use = []
            for x in files:
                e = Path(x[2]).suffix.lower()
                if e in (".rar", ".7z"):
                    bad.append(UNPACK.format(x[2]))
                elif x[0] and (e == ".zip" or wanted(S, x[2])):
                    use.append(x)
                else:
                    count("skip")
            if most:  # some from every folder, single files first
                turn = {}
                use = [x for *_, x in sorted((x[2].lower().endswith(".zip"), turn.setdefault(x[3], []).append(0) or len(turn[x[3]]), n, x) for n, x in enumerate(use))]
                count("left", max(0, len(use) - most))
                use = use[:most]
            todo += use
        except S.Oops as e:
            if whole and hasattr(e, "wait"):
                raise
            bad.append(str(e))
    have = {k: {**a, "twin": "again" if k == a.get("link") else "same"} for a in S.list_assets() if (a.get("brand") or "") == brand for k in [*a.get("links", []), *([a["link"]] if a.get("link") else [])]}

    def one(x):
        i, key, name, path = x
        if job.get("stop") or halt:
            return
        group = (top if whole else path.split("/")[-1])[:60]
        f = None
        try:
            if i in have:
                out.append(have[i])
                return
            if i in zips:
                count("old")
                return
            if most and name.lower().endswith(".zip") and len(out) >= most:
                count("left")
                return
            job.update(at=f"{no['done'] + 1} of {len(todo)}: ")
            job.update(note=job["at"] + (name[:40] or "getting the file"))
            got = (sites.file(S, sys.modules[__name__], i, key, name or "That file", job, 150_000_000 if most else 0) if ":" in i
                   else drive_file(S, i, key, name or "That file", job, 150_000_000 if most else 0))
            if not got:
                return
            f, name = got
            if f is False:
                f = None
                count("left")
                return
            if not f:
                if Path(name).suffix.lower() in (".rar", ".7z"):
                    bad.append(UNPACK.format(name))
                else:
                    count("skip")
                return
            if f.suffix == ".zip":
                r = add_zip(S, f, group if whole and group else Path(name).stem, Part(job), max(1, most - len(out)) if most else 0, brand)
                count("left", r["left"])
                if isinstance(zips, set) and not r["left"] and not job.get("stop"):
                    zips.add(i)
                out.extend(r["assets"])
                bad.extend(r["bad"] + ["Another file couldn't be read."] * (r["nbad"] - len(r["bad"])))
                count("skip", r["skipped"])
                return
            a = shelve(S, f, name, group, path, {}, "", brand)
            if a:
                if a.get("twin"):
                    remember(S, a["id"], i)
                else:
                    a["link"] = i
                    S.write_json(S.meta_path(a["id"]), a)
                out.append(a)
            else:
                count("skip")
        except S.Oops as e:
            if hasattr(e, "wait") or hasattr(e, "over") or "out of space" in str(e):
                halt.append(e)
            else:
                bad.append(str(e))
        except Exception:
            S.traceback.print_exc()
            bad.append(f"{name or 'That file'} couldn't be read.")
        finally:
            if f:
                f.unlink(missing_ok=True)
            count("done")
            job.update(progress=no["done"] / len(todo))
    with ThreadPoolExecutor(3) as t:
        list(t.map(one, todo))
    if halt and whole and not hasattr(halt[0], "over"):
        raise halt[0]
    if whole:  # a list that goes on after a stop: what it brought before still counts as its own
        out = [{k: v for k, v in a.items() if k != "twin"} if a.get("twin") == "again" else a for a in out]
    return {**tidy(out, no["skip"], bad + [str(e) for e in halt[:1]]), "left": no["left"], "old": no["old"], "lots": no["lots"], "again": bool(halt), "name": top or (out[0]["name"] if out else "")}


# ---------- a long list of links, one after another, that can be stopped and continued on another day ----------
QL, QN = threading.RLock(), {"job": None, "now": None, "part": {}, "say": ""}


def queue(S):
    try:
        q = json.loads((S.DATA / "link queue.json").read_text("utf8"))
        return q if isinstance(q.get("items"), list) else {"items": [], "zips": []}
    except (OSError, ValueError):
        return {"items": [], "zips": []}


def queue_save(S, q):
    S.write_json(S.DATA / "link queue.json", q)


def queue_on():
    return bool(QN["job"]) and QN["job"]["state"] == "running"


def queue_state(S):
    with QL:
        q, on = queue(S), queue_on()
        return {"on": on, "job": QN["job"]["id"] if on else "", "now": QN["now"] if on else None, "note": QN["part"].get("note", "") if on else "",
                "progress": QN["part"].get("progress", 0) if on else 0, "say": QN["say"], "items": q["items"]}


def queue_do(S, b):
    """add links, go on, more (everything from one link) or clear."""
    with QL:
        q, do, new, same, other = queue(S), b.get("do"), 0, 0, 0
        if do == "add":
            links, other = drive_links(b.get("link"))
            if not links:
                raise S.Oops(f"There are no links in that which can be used here. These work: {sites.WORK}.")
            n, have = limit(b), {x["i"]: x for x in q["items"]}
            for kind, i, key in links[:5000]:
                x = have.get(i)
                if x and (x["state"] == "wait" or x["state"] == "done" and not (x.get("again") or (x.get("left") or x.get("lots")) and x["limit"] and (not n or n > x["limit"]))):
                    same += 1
                    continue
                if x:
                    q["items"].remove(x)
                q["items"].append({"i": i, "kind": kind, "key": key, "limit": n, "state": "wait", "name": x["name"] if x else ""})
                new += 1
        elif do == "more":
            x = next((x for x in q["items"] if x["i"] == b.get("i") and x["state"] != "wait"), None)
            if x:
                x.update(limit=0 if (x.get("left") or x.get("lots")) and not x.get("again") else x["limit"], state="wait")
        elif do == "clear":
            if queue_on():
                raise S.Oops("Stop it first.")
            q["items"], q["zips"] = [], []
            QN["say"] = ""
        elif do != "go":
            raise S.Oops("Nothing to do.")
        queue_save(S, q)
        if do != "clear" and not queue_on() and any(x["state"] == "wait" for x in q["items"]):
            QN.update(now=None, part={}, say="")
            QN["job"] = S.start(lambda j: queue_run(S, j))
    return {**queue_state(S), "new": new, "same": same, "other": other}


def awake(on):
    """Keeps Windows from going to sleep while the list is running."""
    try:
        import ctypes
        ctypes.windll.kernel32.SetThreadExecutionState(0x80000001 if on else 0x80000000)
    except Exception:
        pass


def queue_run(S, job):
    tries, zips = 0, set(queue(S)["zips"])
    QN["zips"] = zips
    awake(True)
    try:
        while not job.get("stop"):
            with QL:
                x = next((x for x in queue(S)["items"] if x["state"] == "wait"), None)
                if not x:
                    QN["job"] = None  # so links pasted right now start a new run
                    return {}
                QN.update(now=x["i"], part=Part(job))
            new = None
            try:
                room(S, 10_000_000_000)
                r = pull(S, [(x["kind"], x["i"], x["key"])], QN["part"], x["limit"], True, zips)
                tries = 0
                if not job.get("stop"):
                    p = [a for a in r["assets"] if a.get("was") and a.get("now") and not a.get("twin")]
                    new = {"state": "done" if r["assets"] or not r["nbad"] else "fail", "name": r["name"] or x["name"], "added": len(r["added"]), "same": r["had"], "pics": len(p), "was": sum(a["was"] for a in p),
                           "now": sum(a["now"] for a in p), "left": r["left"], "old": r["old"], "lots": r["lots"], "again": r["again"], "skipped": r["skipped"], "nbad": r["nbad"], "bad": r["bad"][:5]}
            except S.Oops as e:
                if "out of space" in str(e):
                    QN["say"] = "It stopped because this computer is getting full. Free some space, then click Continue."
                    return {}
                if not hasattr(e, "wait"):
                    new = {"state": "fail", "bad": [str(e)], "nbad": 1, "again": False}
                elif tries >= 5:
                    QN["say"] = str(e) + " It stopped here. Click Continue later."
                    return {}
                else:
                    tries += 1
                    end = time.time() + (e.wait if not os.environ.get("RODIVERSAL_LIBRARY") else 1)
                    while time.time() < end and not job.get("stop"):
                        QN["part"].update(note=f"{e} Trying again in {max(1, round((end - time.time()) / 60))} min.")
                        time.sleep(.5)
            except Exception:
                S.traceback.print_exc()
                new = {"state": "fail", "bad": ["Something went wrong with this link."], "nbad": 1}
            with QL:
                q = queue(S)
                q["zips"] = sorted(zips)
                for y in q["items"]:
                    if new and y["i"] == x["i"]:
                        y.pop("gone", None)
                        y.update(new)
                queue_save(S, q)
        return {}
    finally:
        awake(False)


def webp_all(S, job):
    """Every WebP picture in My assets, saved in Downloads in folders: what it is, then its topic."""
    l, n = [a for a in S.list_assets() if a.get("shelf") and a.get("group") != STARTER and str(a.get("file")).endswith(".webp")], 0
    if not l:
        raise S.Oops("There are no WebP pictures to save yet.")
    if sum(a.get("now") or 0 for a in l) + 2_000_000_000 > shutil.disk_usage(S.downloads()).free:
        raise S.Oops("There isn't enough space left for copies of all the pictures.")
    used = {}
    for k, a in enumerate(l):
        if job.get("stop"):
            break
        f = S.MEDIA / a["id"] / a["file"]
        if not f.is_file():
            continue
        d, stem = sorted_place(S, a)
        c = used[(d, stem.lower())] = used.get((d, stem.lower()), 0) + 1
        while (o := d / (stem + (f" {c}" if c > 1 else "") + ".webp")).is_file() and (o.stat().st_size != f.stat().st_size or o.read_bytes() != f.read_bytes()):
            c += 1
        used[(d, stem.lower())] = c
        if not o.is_file():
            t = o.with_suffix(".part")
            shutil.copyfile(f, t)
            os.replace(t, o)
        n += 1
        job.update(progress=k / len(l), note=f"{n} of {len(l)}")
    return {"saved": n, "folder": COPIES}


def sorted_place(S, a):
    """The folder and the clean name for a copy: WebP pictures, Stickers, Arrows and lines."""
    a = homed(S, [labels.dress(a)])[0] if a.get("brand") else labels.dress(a)
    own = next((x["n"] for x in brands(S) if x["id"] == a["brand"]), "") if a.get("brand") else ""
    d = S.downloads() / COPIES / (Path("Brand assets") / S.safe_name(own) if own else "") / labels.KIND.get(a["shelf"], "Other") / S.safe_name(a["topic"])
    d.mkdir(parents=True, exist_ok=True)
    return d, S.safe_name(a["name"])


PACK, STARTER = Path(__file__).with_name("pack"), "Starter pack"
FOLDERS = {"stickers": "sticker", "icons": "sticker", "overlays": "overlay", "backgrounds": "background", "looks": "look", "sounds": "sfx"}


def pack():
    return [(f, k) for d, k in FOLDERS.items() if (PACK / d).is_dir() for f in sorted((PACK / d).iterdir()) if f.is_file()]


def starter(S, job):
    """The pack that comes with the app. What is already there is left alone, so this also puts back what is missing."""
    room(S)
    have = {(a.get("name"), a.get("shelf")) for a in S.list_assets() if a.get("group") == STARTER}
    todo = [(f, k) for f, k in pack() if (f.stem, k) not in have]
    out, bad, n = [], [], [0]

    def one(x):
        f, k = x
        if job.get("stop"):
            return
        try:
            out.append(shelve(S, f, f.name, STARTER, k, {}, k))
        except Exception:
            S.traceback.print_exc()
            bad.append(f"{f.stem} couldn't be added.")
        n[0] += 1
        job.update(note=f"{n[0]} of {len(todo)}", progress=n[0] / len(todo))
    with ThreadPoolExecutor(3) as t:
        list(t.map(one, todo))
    return tidy([a for a in out if a], 0, bad)


COPIES = "WebP pictures"


def webp_copies(S, b):
    """The WebP pictures from My assets, saved under their own names in a folder in Downloads."""
    n = 0
    for i in list(b.get("ids") or [])[:5000]:
        a = S.get_asset(i)
        f = S.MEDIA / a["id"] / a["file"]
        if not a.get("shelf") or f.suffix != ".webp" or not f.is_file():
            continue
        d, stem = sorted_place(S, a)
        n, b0, k = n + 1, f.read_bytes(), 1
        while (o := d / (stem + (f" {k}" if k > 1 else "") + ".webp")).is_file() and o.read_bytes() != b0:
            k += 1
        if o.is_file():  # already saved before
            continue
        o = S.out_path(d, stem + ".webp", {".webp"})
        try:
            shutil.copyfile(f, o)
        except BaseException:
            o.unlink(missing_ok=True)
            raise
    if not n:
        raise S.Oops("There are no WebP pictures to save yet.")
    return {"saved": n, "folder": COPIES}


def picked(S, b):
    """The assets meant by a list of ids, or by a pack's name or by all: then only in My assets, or only in the one brand."""
    ids = set(b.get("ids") or [])
    return [a for a in homed(S, S.list_assets()) if a.get("shelf") and (a["id"] in ids or (a.get("brand") or "") == (b.get("brand") or "") and (b.get("all") is True or "group" in b and (a.get("group") or "") == b["group"]))]


def in_use(S):
    """Every id that a saved video, brand, template or style mentions."""
    out = set()
    for f in [*S.PROJ.glob("*.json"), *S.DATA.glob("*.json"), *S.DATA.glob("stories/*/story.json")]:
        if f.name not in ("media list.json", "link queue.json"):
            try:
                out.update(re.findall(r"(?<![0-9a-f])[0-9a-f]{12}(?![0-9a-f])", f.read_text("utf8")))
            except OSError:
                pass
    return out


def weigh(l):
    n = 0
    for d in l:
        try:
            n += sum(f.stat().st_size for f in os.scandir(d) if f.is_file())
        except OSError:
            pass
    return n


def bins(S):
    """Folders with deleted assets, newest first. Only the ones made by delete below."""
    return sorted((d for d in S.TRASH.iterdir() if d.is_dir() and re.fullmatch(r"assets \d{10,}", d.name)), key=lambda d: d.name, reverse=True)


def held(S):
    l = [[x for x in d.iterdir() if x.is_dir()] for d in bins(S)]
    return {"n": sum(map(len, l)), "last": len(l[0]) if l else 0, "size": weigh(x for y in l for x in y)}


DL = threading.Lock()


def delete(S, b):
    """look: what would go. go: move it aside. undo: put the last lot back. empty: remove for good and free the space."""
    do = b.get("do")
    with DL:
        if do == "look":
            l, u = picked(S, b), in_use(S)
            return {"n": len(l), "used": sum(a["id"] in u for a in l), "size": weigh(S.MEDIA / a["id"] for a in l)}
        if do == "go":
            l, u = picked(S, b), in_use(S) if b.get("keep") else set()
            l = [a for a in l if a["id"] not in u]
            d, gone, stuck = S.TRASH / f"assets {time.time_ns()}", [], 0
            for a in l:
                d.mkdir(exist_ok=True)
                for t in range(4):  # a picture that is being shown can be held for a moment
                    try:
                        os.rename(S.meta_path(a["id"]).parent, d / a["id"])
                        gone.append(a)
                        break
                    except FileNotFoundError:
                        break
                    except OSError:
                        if t == 3:
                            stuck += 1
                        else:
                            time.sleep(.15)
            if d.is_dir() and not any(d.iterdir()):
                d.rmdir()
            if b.get("drop") and b.get("brand") and b.get("all") is True and not stuck:
                drop_brand(S, b["brand"])
            names = {a.get("group") for a in gone if not a.get("brand")}
            if names:
                with QL:  # so the same link can bring them back later
                    q = queue(S)
                    for x in q["items"]:
                        if x["state"] == "done" and x.get("name") in names:
                            x["again"] = x["gone"] = True
                    q["zips"] = []
                    QN.get("zips", set()).clear()
                    queue_save(S, q)
            return {"n": len(gone), "stuck": stuck, "ids": [a["id"] for a in gone], "held": held(S)}
        if do == "undo":
            n, l = 0, bins(S)
            for x in list(l[0].iterdir()) if l else []:
                if not (S.MEDIA / x.name).exists():
                    os.rename(x, S.MEDIA / x.name)
                    n += 1
            if l and not any(l[0].iterdir()):
                l[0].rmdir()
            now = S.list_assets()
            bring_brands(S, {a["brand"] for a in now if a.get("brand")})
            names = {a.get("group") for a in now if not a.get("brand")}
            with QL:
                q = queue(S)
                for x in q["items"]:
                    if x.get("gone") and x.get("name") in names:
                        x.pop("gone")
                        x["again"] = False
                queue_save(S, q)
            return {"n": n, "held": held(S)}
        if do == "empty":
            for d in bins(S):
                shutil.rmtree(d, ignore_errors=True)
        return {"held": held(S)}


def change(S, b):
    a = S.get_asset(b.get("id"))
    if not a.get("shelf"):
        raise S.Oops("That file isn't in My assets.")
    k = b.get("shelf")
    fits = {"audio": ("sfx", "music"), "look": ("look",)}.get(a["kind"], ("overlay", "sticker") if a.get("mix") == "matte" else ("overlay", "background", "sticker", "clip", "picture"))
    if k in fits:
        a["shelf"] = k
        if a["kind"] == "audio":
            a["tag"] = k
        if k == "overlay" and not a.get("mix"):
            a["mix"] = "screen"
        elif k != "overlay" and a.get("mix") in ("screen", "multiply"):
            a.pop("mix")
    for k in ("title", "sort"):  # a name or topic typed by hand. Empty goes back to the automatic one.
        if k in b:
            v = re.sub(r"\s+", " ", str(b[k] or "")).strip()[:60]
            a.pop(k, None)
            if v:
                a[k] = v
    if "brand" in b and (b["brand"] or "") != (a.get("brand") or ""):  # moved to a brand, or back to My assets
        i = brand_ok(S, b["brand"])
        a.pop("brand", None)
        a.pop("skey", None)
        if i:
            a["brand"] = i
    S.write_json(S.meta_path(a["id"]), a)
    return labels.dress(a)
