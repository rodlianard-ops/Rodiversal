"""Links to places other than Google Drive: MEGA, MediaFire, Dropbox, and plain links to one file.
Every id made here starts with the place it is from, like "mega:", so it never mixes with a Google Drive id."""
import base64, html, ipaddress, json, os, re, socket, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

UA = {"User-Agent": "video-editor/1.0"}
PLACE = {"mega": "MEGA", "mf": "MediaFire", "dbx": "Dropbox", "web": "Direct link"}
WORK = "Google Drive, MEGA, MediaFire, Dropbox, and links that end in a file name like .png, .mp4 or .zip"
TEST = os.environ.get("RODIVERSAL_LIBRARY", "").rstrip("/")
MEGA, MF_API, MF_FILE, DBX = "https://g.api.mega.co.nz/cs?", "https://www.mediafire.com/api/1.5/folder/", "https://www.mediafire.com/file/", "https://www.dropbox.com"
if TEST:
    MEGA, MF_API, MF_FILE, DBX = TEST + "/mega?", TEST + "/mfapi/", TEST + "/mffile/", TEST + "/dbx"


def place(i):
    return PLACE.get(i.split(":")[0], "Google Drive") if ":" in i else "Google Drive"


def read(S, p, ends):
    """(what it is, id, key) for a link we can use, or None. p is the link, already taken apart."""
    h, f = (p.hostname or "").removeprefix("www."), urllib.parse.unquote(p.fragment)
    if h in ("mega.nz", "mega.co.nz", "mega.io"):
        m = re.match(r"/(file|folder)/([\w-]{8})", p.path)
        if m:
            k = re.match(r"([\w-]{22,43})(?:/(file|folder)/([\w-]{8}))?", f)
            what, i, key, inner = m[1], m[2], k[1] if k else "", k if k and k[2] and m[1] == "folder" else None
        else:
            m = re.match(r"(F?)!([\w-]{8})(?:!([\w-]{22,43}))?(?:([!?])([\w-]{8}))?", f)  # how MEGA links looked before 2020
            if not m:
                return None
            what, i, key, inner = "folder" if m[1] else "file", m[2], m[3] or "", [0, 0, "folder" if m[4] == "!" else "file", m[5]] if m[1] and m[5] else None
        return (inner[2], f"mega:{i}/{inner[3]}", key) if inner else (what, "mega:" + i, key)
    if h in ("mediafire.com", "app.mediafire.com"):
        m = re.match(r"/(?:(folder|file|file_premium|view|download)/)?([a-z0-9]{11,15})(?:/|$)", p.path) or re.match(r"()([a-z0-9]{11,15})$", p.query)
        return ("folder" if m[1] == "folder" or h.startswith("app.") and len(m[2]) == 13 else "file", "mf:" + m[2], "") if m else None
    if h == "dropbox.com":
        k = (urllib.parse.parse_qs(p.query).get("rlkey") or [""])[0]
        return ("file", "dbx:" + p.path + (f"?rlkey={k}" if re.fullmatch(r"\w{1,60}", k) else ""), "") if re.match(r"/(s|sh|scl/f[io])/[\w-]+", p.path) else None
    if h and not h.endswith("google.com") and p.scheme in ("http", "https") and Path(urllib.parse.unquote(p.path)).suffix.lower() in ends:
        return "file", "web:" + p._replace(fragment="").geturl(), ""
    return None


def over(S, text):
    """An Oops that stops only this link. The rest of the list goes on, and this one can be tried again later."""
    e = S.Oops(text)
    e.over = True
    return e


def guard(S, url):
    """Only places on the internet, never this computer or something on the same network."""
    p = urllib.parse.urlparse(url)
    if p.scheme not in ("http", "https"):
        raise S.Oops("That link doesn't go to a file on the internet.")
    if not TEST:
        for x in socket.getaddrinfo(p.hostname, p.port or 443, type=socket.SOCK_STREAM):
            if not ipaddress.ip_address(x[4][0].split("%")[0]).is_global:
                raise S.Oops("That link doesn't go to a file on the internet.")


def get(S, url, name, site, data=None):
    class Hop(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, headers, new):
            guard(S, new)
            return super().redirect_request(req, fp, code, msg, headers, new)
    for n in range(3):
        try:
            guard(S, url)
            safe = urllib.parse.quote(url, safe="%/:=&?~#+!$,;'@()*[]")
            return urllib.request.build_opener(Hop).open(urllib.request.Request(safe, data, {**UA, **({"Content-Type": "application/json"} if data else {})}), timeout=40)
        except urllib.error.HTTPError as e:
            if e.code in (500, 502, 503, 504) and n < 2:
                time.sleep(1 + 2 * n)
                continue
            if e.code in (402, 429, 509):
                raise over(S, f"{site} only allows so much downloading for free, and that is used up for now. Try this link again in a few hours.")
            raise S.Oops(f"{name} is private, or it was removed." if e.code in (400, 401, 403, 404, 410) else f"{site} didn't answer for {name}. Try again later.")
        except OSError:
            if n < 2:
                time.sleep(1 + n)
                continue
            try:
                socket.create_connection(("drive.google.com", 443), 6).close()
            except OSError:
                e = S.Oops("The internet couldn't be reached. Check it, then try again.")
                e.wait = 60
                raise e
            raise S.Oops(f"{site} couldn't be reached for {name}. Try again later.")


# ---------- MEGA: the files are locked, and the key is the last part of the link ----------
def unb(s):
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def aes(S):
    try:
        from Cryptodome.Cipher import AES
        return AES
    except ImportError:
        raise S.Oops("A part that opens MEGA links is missing. Close Rodiversal, open it again, then try once more.")


def half(k):
    return bytes(a ^ b for a, b in zip(k[:16], k[16:])) if len(k) == 32 else k


def label(S, at, k):
    """The name of a MEGA file or folder, or "" when the key doesn't fit."""
    try:
        s = aes(S).new(half(k), aes(S).MODE_CBC, bytes(16)).decrypt(unb(at)).rstrip(b"\0")
        return str(json.loads(s[4:])["n"]).replace("/", " ") if s[:5] == b"MEGA{" else ""
    except (ValueError, KeyError, TypeError):
        return ""


def mega(S, q, share, name):
    for n in range(4):
        with get(S, MEGA + urllib.parse.urlencode({"id": int(time.time() * 1000) % 10 ** 9, **({"n": share} if share else {})}), name, "MEGA", json.dumps([q]).encode()) as u:
            r = json.loads(u.read(200_000_000))
        r = r[0] if isinstance(r, list) and r else r
        c = r if isinstance(r, int) else r.get("e") if isinstance(r, dict) and isinstance(r.get("e"), int) else 0
        if not c and isinstance(r, dict):
            return r
        if c in (-3, -4) and n < 3:
            time.sleep(1 + 2 * n)
            continue
        if c in (-3, -4, -17):
            raise over(S, "MEGA only allows so much downloading for free, and that is used up for now. Try this link again in a few hours.")
        raise S.Oops(f"{name} isn't available on MEGA right now. Try again later." if c == -18 else f"{name} is private, or it was removed from MEGA.")


HALF = "That MEGA link isn't complete. Copy the whole link again, with the part after the #."


def mega_tree(S, share, key, name):
    """{handle: (is it a folder, parent, name, key)} of everything in a shared MEGA folder, and the handle of its top."""
    k = unb(key)
    if len(k) != 16:
        raise S.Oops(HALF)
    out, first, box = {}, "", aes(S).new(k, aes(S).MODE_ECB)
    for x in mega(S, {"a": "f", "c": 1, "r": 1, "ca": 1}, share, name).get("f") or []:
        try:
            nk = box.decrypt(unb(str(x["k"]).split("/")[0].split(":")[-1]))
        except (KeyError, ValueError):
            continue
        n = label(S, x.get("a", ""), nk)
        first = first or (x["h"] if x["t"] == 1 else "")
        if n:
            out[x["h"]] = (x["t"] == 1, x.get("p"), n, nk)
    if first not in out:
        raise S.Oops(HALF)
    return out, first


def mega_folder(S, i, key, job, most):
    share, _, inner = i[5:].partition("/")
    job.update(note="Looking in the folder")
    t, top = mega_tree(S, share, key, "That folder")
    top = inner or top
    if top not in t:
        raise S.Oops("That folder was removed from MEGA.")
    files = []
    for h, (fold, up, n, k) in t.items():
        if fold:
            continue
        path, deep = [], 0
        while up in t and up != top and deep < 40:
            path.insert(0, t[up][2])
            up, deep = t[up][1], deep + 1
        if up == top:
            files.append((f"mega:{share}/{h}", base64.urlsafe_b64encode(k).decode().rstrip("="), n, "/".join([t[top][2], *path])))
    return t[top][2], files, [], False


def mega_file(S, i, key, name):
    share, _, h = i[5:].partition("/")
    k = unb(key) if key else b""
    if h and len(k) == 16:  # a link to one file in a shared folder
        t, _ = mega_tree(S, share, key, name)
        k = t[h][3] if h in t else b""
    if len(k) != 32:
        raise S.Oops(HALF if not h else f"{name} was removed from MEGA.")
    r = mega(S, {"a": "g", "g": 1, "ssl": 2, **({"n": h} if h else {"p": share})}, share if h else "", name)
    real = label(S, r.get("at", ""), k)
    if not real:
        raise S.Oops(HALF)
    return real, int(r.get("s") or 0), r.get("g"), aes(S).new(half(k), aes(S).MODE_CTR, nonce=k[16:24], initial_value=0).decrypt


# ---------- MediaFire ----------
def mf(S, what, name, **q):
    with get(S, MF_API + what + ".php?" + urllib.parse.urlencode({**q, "response_format": "json"}), name, "MediaFire") as u:
        r = json.loads(u.read(20_000_000)).get("response") or {}
    if r.get("result") != "Success":
        raise S.Oops(f"{name} is private, or it was removed from MediaFire.")
    return r


def mf_folder(S, i, key, job, most):
    top = str(mf(S, "get_info", "That folder", folder_key=i[3:])["folder_info"].get("name") or "MediaFire").replace("/", " ")
    files, bad, seen, todo = [], [], {i[3:]}, [(i[3:], top, 0)]
    while todo and not job.get("stop") and len(files) < (most * 20 or 60000):
        k, path, deep = todo.pop(0)
        job.update(note=f"Looking in {path.split('/')[-1]}: {len(files):,} files so far")
        try:
            for what in ("files", "folders"):
                for n in range(1, 700):
                    c = mf(S, "get_content", f"The folder {path.split('/')[-1]}", folder_key=k, content_type=what, chunk=n)["folder_content"]
                    for x in c.get(what) or []:
                        if what == "files":
                            files.append(("mf:" + x["quickkey"], "", str(x["filename"]).replace("/", " "), path))
                        elif x["folderkey"] not in seen and deep < 12 and x.get("name") != "__MACOSX":
                            seen.add(x["folderkey"])
                            todo.append((x["folderkey"], path + "/" + str(x["name"]).replace("/", " "), deep + 1))
                    if c.get("more_chunks") != "yes" or job.get("stop"):
                        break
        except S.Oops as e:
            if hasattr(e, "wait") or not files and not todo:
                raise
            bad.append(str(e))
    return top, files, bad, bool(todo)


def mf_file(S, i, name):
    with get(S, MF_FILE + i[3:], name, "MediaFire") as u:
        s = u.read(3_000_000).decode("utf8", "replace")
    m = re.search(r'data-scrambled-url="([\w+/=-]+)"', s)
    url = unb(m[1].rstrip("=").replace("+", "-").replace("/", "_")).decode("utf8", "replace") if m else ""
    if not url.startswith("http"):
        m = re.search(r'<a[^>]*href="(https?://[^"]+)"[^>]*id="downloadButton"', s) or re.search(r'<a[^>]*id="downloadButton"[^>]*href="(https?://[^"]+)"', s)
        url = html.unescape(m[1]) if m else ""
    if not url:
        raise S.Oops(f"{name} has a password on MediaFire. Download it yourself, then add it here." if re.search(r"(?i)password.protected|enter.{0,20}password", s) else f"{name} is private, or it was removed from MediaFire.")
    return url


# ---------- the two things the library asks for ----------
def folder(S, i, key, job, most=0):
    """The same as the Google Drive one: the name, every file in it, problems, and if there is more."""
    return (mega_folder if i.startswith("mega:") else mf_folder)(S, i, key, job, most)


def file(S, L, i, key, name, job, most=0):
    """Downloads one file under our own temporary name, like the Google Drive one."""
    site = place(i)
    for n in range(3):
        real, size, dec = "", 0, None
        if i.startswith("mega:"):
            real, size, url, dec = mega_file(S, i, key, name)
            ok = L.fits(S, real, size, most)
            if ok is not True:
                return ok, real
            if not url:
                raise over(S, "MEGA only allows so much downloading for free, and that is used up for now. Try this link again in a few hours.")
        elif i.startswith("mf:"):
            url = mf_file(S, i, name)
        else:
            url = DBX + i[4:] + ("&" if "?" in i else "?") + "dl=1" if i.startswith("dbx:") else i[4:]
        with get(S, url, real or name, site if site != "Direct link" else "That website") as u:
            if not real:
                d = u.headers.get("Content-Disposition") or ""
                if u.headers.get_content_type() in ("text/html", "application/xhtml+xml"):
                    raise S.Oops(f"{name} is private, or it was removed from Dropbox." if site == "Dropbox" else "That link opens a web page, not a file." if site == "Direct link" else f"MediaFire didn't give the file {name}. Try again later.")
                m = re.search(r"filename\*=UTF-8''([^;]+)", d)
                real = urllib.parse.unquote(m[1]) if m else (re.search(r'filename="([^"]*)"', d) or ["", ""])[1].encode("latin1", "replace").decode("utf8", "replace")
                real = Path(real.replace("\\", "/")).name or Path(urllib.parse.unquote(urllib.parse.urlparse(url).path)).name or name
                size = int(u.headers.get("Content-Length") or 0)
                ok = L.fits(S, real, size, most)
                if ok is not True:
                    return ok, real
            got = L.save(S, u, real, size, job, most, dec)
        if got is None:
            return None
        if got != "":
            return got, real
        time.sleep(1 + n)
    raise S.Oops(f"The download of {real or name} was cut off. Try again.")
