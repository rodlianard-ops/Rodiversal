"""Tells you when a newer Rodiversal is on its public page, and puts it in with one click. Nothing about you is sent."""
import hashlib, json, os, re, threading, time, urllib.request, uuid, zipfile

REPO = "rodlianard-ops/Rodiversal"
ASK = os.environ.get("RODIVERSAL_NEWER") or f"https://api.github.com/repos/{REPO}/releases/latest"
FILES = os.environ.get("RODIVERSAL_NEWER_FILES") or f"https://github.com/{REPO}/releases/download/"
MOST = 300_000_000
SEEN, LOCK = {"at": 0.0, "r": None}, threading.Lock()


def number(t):
    m = re.fullmatch(r"v?(\d{1,4})\.(\d{1,4})(?:\.(\d{1,4}))?", str(t or "").strip())
    return tuple(int(x or 0) for x in m.groups()) if m else None


def open_(url, wait):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "video-editor/1.0", "Accept": "*/*"}), timeout=wait)


def latest(S, now=False):
    """The newest release, asked at most once an hour. None when it can't be reached or isn't complete yet."""
    with LOCK:
        if SEEN["at"] and time.time() - SEEN["at"] < (5 if now else 3600):
            return SEEN["r"]
        r = None
        try:
            with open_(ASK, 8) as u:
                o = json.loads(u.read(2_000_000))
            f = next((x for x in o.get("assets") or [] if x.get("name") == "Rodiversal.zip"), {})
            sha = re.fullmatch(r"sha256:([0-9a-f]{64})", str(f.get("digest") or ""))
            url = str(f.get("browser_download_url") or "")
            if number(o.get("tag_name")) and sha and url.startswith(FILES) and 0 < int(f.get("size") or 0) < MOST:
                news = [re.sub(r"[*`_]", "", x[2:]).strip()[:160] for x in str(o.get("body") or "").splitlines() if x.startswith("- ") and "Rodiversal." not in x][:4]
                r = {"tag": o["tag_name"].lstrip("v"), "url": url, "size": int(f["size"]), "sha": sha[1], "news": news}
        except Exception as e:  # no internet, or GitHub is busy: just try again later
            print("Couldn't look for a new version:", e)
        SEEN.update(at=time.time(), r=r)
        return r


def state(S, now=False):
    r = latest(S, now)
    more = bool(r) and number(r["tag"]) > number(S.RELEASE)
    return {"have": S.RELEASE, "asked": bool(r), "newer": more, **({"latest": r["tag"], "size": r["size"], "news": r["news"]} if more else {})}


def busy(S, job):
    lib = S.library()
    mine = {job["id"], (lib.QN["job"] or {}).get("id")}
    return bool(S.EXPORTS) or any(j["state"] == "running" and j["id"] not in mine for j in list(S.JOBS.values()))


WORKING = "Rodiversal is still working on something. Let it finish, then update."


def get(S, job):
    if not LOCK_GET.acquire(blocking=False):
        raise S.Oops("The update is already on its way.")
    t = S.TMP / uuid.uuid4().hex
    paused = False
    try:
        if busy(S, job):
            raise S.Oops(WORKING)
        r = latest(S, True)
        if not r:
            raise S.Oops("The new version couldn't be reached. Check your internet and try again.")
        if number(r["tag"]) <= number(S.RELEASE):
            raise S.Oops("You already have the newest version.")
        job.update(note="Downloading the update", progress=.02)
        h, n = hashlib.sha256(), 0
        try:
            with open_(r["url"], 30) as u, open(t, "wb") as f:
                while c := u.read(262144):
                    n += len(c)
                    if n > r["size"]:
                        break
                    h.update(c)
                    f.write(c)
                    job["progress"] = .02 + .88 * n / r["size"]
        except OSError:
            raise S.Oops("The download stopped. Nothing was changed. Check your internet and try again.")
        if n != r["size"] or h.hexdigest() != r["sha"]:
            raise S.Oops("The download didn't arrive in one piece, so nothing was changed. Try again.")
        job.update(note="Checking the update", progress=.92)
        look(S, t, r["tag"])
        lib = S.library()
        if lib.queue_on():  # the list of links stops, and goes on by itself in the new version
            job.update(note="Pausing your list of links")
            lib.QN["job"]["stop"] = 1
            paused = True
            end = time.time() + 120
            while lib.queue_on() and time.time() < end:
                time.sleep(.2)
            if lib.queue_on():
                raise S.Oops(WORKING)
            (S.DATA / "go on.txt").write_text("links", "utf8")
        if busy(S, job):
            raise S.Oops(WORKING)
        job.update(note="Putting it in", progress=.97)
        S.update(t)
        paused = False
        return {"latest": r["tag"]}
    finally:
        t.unlink(missing_ok=True)
        if paused:  # it didn't work out: carry on as before
            go_on(S)
        LOCK_GET.release()


LOCK_GET = threading.Lock()


def look(S, z, tag):
    """Every program file must be readable, and it must be the version the page promised."""
    try:
        with zipfile.ZipFile(z) as f:
            if f.testzip():
                raise S.Oops("The download is damaged, so nothing was changed. Try again.")
            for n in f.namelist():
                if n.startswith("Rodiversal/app/") and n.endswith((".py", ".pyw")):
                    compile(f.read(n).decode("utf-8-sig"), n, "exec")
            m = re.search(r'^RELEASE = "([\d.]+)"', f.read("Rodiversal/app/server.py").decode("utf8"), re.M)
    except (zipfile.BadZipFile, KeyError, SyntaxError, ValueError):
        raise S.Oops("There is a problem with this update, so nothing was changed.")
    if not m or number(m[1]) != number(tag):
        raise S.Oops("This update isn't ready yet, so nothing was changed. Try again later.")


def go_on(S):
    """After an update, the list of links continues where it stopped."""
    f = S.DATA / "go on.txt"
    f.unlink(missing_ok=True)
    try:
        S.library().queue_do(S, {"do": "go"})
    except Exception as e:
        print("The list of links didn't continue:", e)
