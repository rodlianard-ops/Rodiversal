"""Spots files that are here already: the same file under any name, and the same song from another download.
It only looks. Files that are already here are never changed or removed. S is the running server module."""
import filecmp, hashlib, os, shutil, threading

import numpy as np

LK, DOOR = threading.Lock(), threading.Lock()
BOOK = {"on": False, "sum": {}, "size": {}, "song": {}}
SONG = 20  # seconds. Shorter sounds are only compared as files


def total(f):
    h = hashlib.sha256()
    with open(f, "rb") as o:
        while c := o.read(1 << 20):
            h.update(c)
    return h.hexdigest()


def learn(S, a):
    try:
        n = os.stat(S.MEDIA / a["id"] / a["file"]).st_size
    except (OSError, KeyError):
        return
    with LK:
        BOOK["size"].setdefault(n, set()).add(a["id"])
        if a.get("sum"):
            BOOK["sum"].setdefault(a["sum"], set()).add(a["id"])
        if a.get("kind") == "audio" and a.get("tag") != "voice" and a.get("dur", 0) >= SONG:
            BOOK["song"][a["id"]] = a["dur"]


def ready(S):
    if not BOOK["on"]:
        with DOOR:
            if not BOOK["on"]:
                for a in S.list_assets():
                    learn(S, a)
                BOOK["on"] = True


def live(S, ids, ok):
    with LK:
        ids = list(ids)
    for i in ids:
        try:
            a = S.get_asset(i)
        except (S.Oops, OSError, ValueError):
            continue
        if ok(a):
            yield a


def same_file(S, total, ok):
    """The one that came from exactly this file, whatever it was called."""
    ready(S)
    return next((a for a in live(S, BOOK["sum"].get(total, ()), ok) if a.get("sum") == total), None)


# ---------- songs, compared by how they sound ----------
def song(S, a):
    """32 yes-or-no facts, 20 times a second: is this tone getting louder than the one next to it? Another file
    type, quality or volume hardly changes them."""
    f = S.MEDIA / a["id"] / "song.fp"
    if f.is_file():
        return np.fromfile(f, np.uint32)
    x = np.fromfile(S.MEDIA / a["id"] / "speech.wav", np.int16, count=22 + 16000 * 480)[22:].astype(np.float32) / 32768
    n, hop, size = 6400, 800, 8192
    if len(x) < n + hop * 8:
        return np.zeros(0, np.uint32)
    w = np.lib.stride_tricks.sliding_window_view(x, n)[::hop]
    edge = np.unique(np.round(np.geomspace(300, 3000, 34) * size / 16000).astype(int))
    han, E, loud = np.hanning(n).astype(np.float32), [], []
    for k in range(0, len(w), 400):
        p = np.abs(np.fft.rfft(w[k:k + 400] * han, size)) ** 2
        E.append(np.add.reduceat(p, edge, 1)[:, :33])
        loud.append((w[k:k + 400] ** 2).mean(1) > 1e-6)
    E, loud = np.concatenate(E), np.concatenate(loud)
    d = E[:, :-1] - E[:, 1:]
    b = (d[4:] - d[:-4] > 0) @ (1 << np.arange(32, dtype=np.uint64))
    r = np.where(loud[4:] & loud[:-4], np.maximum(b, 1), 0).astype(np.uint32)  # 0 is silence
    r.tofile(f)
    return r


ONES = np.array([bin(i).count("1") for i in range(65536)], np.uint8)


def apart(a, b):
    """How different two songs are: near 0 is the same recording, near 0.5 is another one."""
    def at(k, step):
        x, y = a[max(0, k):], b[max(0, -k):]
        n = min(len(x), len(y))
        x, y = x[:n:step], y[:n:step]
        on = (x > 0) & (y > 0)
        if on.sum() * step < max(300, .7 * min(len(a), len(b))):
            return 1.0
        d = (x ^ y)[on]
        return float((ONES[d & 65535] + ONES[d >> 16]).mean() / 32)
    if min(len(a), len(b)) < 300:
        return 1.0
    k = min(range(-160, 161), key=lambda k: at(k, 4))
    return min(at(j, 1) for j in range(k - 1, k + 2))


NEAR = .2


def same_song(S, a, ok):
    if a.get("kind") != "audio" or a.get("dur", 0) < SONG:
        return None
    with LK:
        ids = [i for i, d in BOOK["song"].items() if abs(d - a["dur"]) < 8 and i != a["id"]]
    best = (NEAR, None)
    for b in live(S, ids, ok):
        try:
            best = min(best, (apart(song(S, a), song(S, b)), b), key=lambda x: x[0])
        except OSError:
            continue
    return best[1]


def same_result(S, a, ok):
    """For files from before this version: they were made the same way, so the same file gave the same result."""
    f = S.MEDIA / a["id"] / a["file"]
    for b in live(S, BOOK["size"].get(f.stat().st_size, ()), ok):
        g = S.MEDIA / b["id"] / b["file"]
        try:
            if b["id"] != a["id"] and b["kind"] == a["kind"] and g.suffix == f.suffix and filecmp.cmp(f, g, False):
                return b
        except OSError:
            continue
    return None


def settle(S, a, ok, twice=False):
    """The last step for a new file. When it is here already the new copy goes, and the one from before is given back."""
    ready(S)
    if not twice and a.get("kind") == "audio" and a.get("dur", 0) >= SONG:
        song(S, a)
    with DOOR:  # one at a time, so two of the same that arrive together are noticed too
        how = "same"
        b = None if twice else same_result(S, a, ok)
        if not b and not twice:
            how, b = "sound", same_song(S, a, ok)
        if b:
            shutil.rmtree(S.MEDIA / a["id"], ignore_errors=True)
            return {**b, "twin": how}
        S.write_json(S.MEDIA / a["id"] / "meta.json", a)
        learn(S, a)
        return a


def take(S, src, name, job, tag="media", twice=False):
    """A file for a video. One that is here already is used again."""
    if tag == "voice":
        return S.ingest(src, name, job, tag)
    t = total(src)
    ok = lambda b: b.get("tag") == tag and not b.get("brand") and (not b.get("shelf") or b.get("kind") == "audio")
    b = None if twice else same_file(S, t, ok)
    if b:
        os.unlink(src)
        return {**b, "twin": "same"}
    a = S.ingest(src, name, job, tag)
    a["sum"] = t
    return settle(S, a, ok, twice)
