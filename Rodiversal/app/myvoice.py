"""Voices that speak Tagalog, Taglish and English: the person's own voice, copied from a short recording, and two ready-made Filipino ones.
The model (VoxCPM2, run by llama.cpp) works on this computer, so a recording never leaves it. S is the running server module."""
import base64, ctypes, difflib, hashlib, io, json, os, re, secrets, shutil, socket, subprocess, threading, time, unicodedata, urllib.error, urllib.request, uuid, wave, zipfile
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
HF = "https://huggingface.co/ggml-org/VoxCPM2-GGUF/resolve/7ea3060b0878d56dc14325b24daadd18de7a943c/"
FILES = [
    ("player.zip", "https://github.com/ggml-org/llama.cpp/releases/download/b13735/llama-b13735-bin-win-vulkan-x64.zip", 31199813, "846bee5b71f06f9b371939bba1d1abcda13944891eb5d7abe24ca66ba386514e"),
    ("VoxCPM2-Q8_0.gguf", HF + "VoxCPM2-Q8_0.gguf", 1565764064, "b09cd3afab454f23922632fd474aa0d5d667e128e8bf36e81e77ec7e71fac64b"),
    ("mmproj-VoxCPM2-BF16.gguf", HF + "mmproj-VoxCPM2-BF16.gguf", 2007741504, "2d0be367461d11e12a8544487491936a8f1d61d70d5313bb25dd50a4693be2ee"),
]
GB = round(sum(f[2] for f in FILES) / 1e9, 1)
READY = {"ph:woman": ("Filipina woman", "ph-woman.mp3"), "ph:man": ("Filipino man", "ph-man.mp3")}
LOCK = threading.Lock()         # one voice at a time, it is hard work for the computer
RATE, PACE = 48000, [.33]       # PACE: seconds of work for each letter, learned while it works


def is_mine(v):
    """Voices from here have an id with a colon. The English ones in maker.py don't."""
    return str(v or "").startswith(("my:", "ph:"))


# ---------- the files of the model ----------
def mdir(S):
    return S.DATA / "speech models" / "my voice"


def have(S):
    d = mdir(S)
    return (d / "player" / "llama-server.exe").is_file() and all((d / n).is_file() and (d / n).stat().st_size == s for n, _, s, _ in FILES[1:])


def get(S, job):
    """Downloads the model once. A download that was cut off goes on where it stopped, and every file is checked."""
    if have(S):
        return state(S)
    if os.name != "nt":
        raise S.Oops("This voice only works on Windows for now.")
    if not GETTING.acquire(blocking=False):
        raise S.Oops("The voice is already being downloaded.")
    try:
        d = mdir(S)
        d.mkdir(parents=True, exist_ok=True)
        total = sum(f[2] for f in FILES)
        there = sum(p.stat().st_size for p in d.glob("*") if p.is_file())
        if shutil.disk_usage(d).free < total - there + 1.5e9:
            raise S.Oops(f"This voice needs {GB} GB, and there isn't enough free space on this disk. Make some room and try again.")
        done = 0
        for n, url, size, sha in FILES:
            p = d / n
            if not (p.is_file() and p.stat().st_size == size) and not (n == "player.zip" and (d / "player" / "llama-server.exe").is_file()):
                fetch(S, url, p, size, sha, job, done, total)
                if n == "player.zip":
                    unpack(S, p, d)
            done += size
        return state(S)
    finally:
        GETTING.release()


GETTING = threading.Lock()


def fetch(S, url, p, size, sha, job, done, total):
    t = p.with_name(p.name + ".part")
    bad = 0
    while (at := t.stat().st_size if t.is_file() else 0) < size:
        try:
            q = urllib.request.Request(url, headers={"User-Agent": "video-editor/1.0", **({"Range": f"bytes={at}-"} if at else {})})
            with urllib.request.urlopen(q, timeout=60) as u, open(t, "ab" if at and u.status == 206 else "wb") as o:
                at = o.tell()
                while c := u.read(1 << 20):
                    o.write(c)
                    at += len(c)
                    bad = 0
                    job.update(note=f"Getting the voice, {(done + at) / 1e9:.1f} of {GB} GB", progress=min(.98, (done + at) / total))
        except OSError as e:
            print("voice download:", e)
        if t.is_file() and t.stat().st_size < size:
            bad += 1
            if bad > 4:
                raise S.Oops("The download stopped. Check your internet and press the button again. It goes on where it stopped.")
            time.sleep(2 * bad)
    job.update(note="Checking the download")
    h = hashlib.sha256()
    with open(t, "rb") as f:
        while c := f.read(1 << 22):
            h.update(c)
    if h.hexdigest() != sha:
        t.unlink(missing_ok=True)
        raise S.Oops("The voice didn't download correctly. Try again.")
    os.replace(t, p)


def unpack(S, p, d):
    """Only the program and its parts, each by its plain name, so nothing can land outside this folder."""
    tmp = d / f"player {uuid.uuid4().hex[:6]}"
    tmp.mkdir()
    with zipfile.ZipFile(p) as z:
        for i in z.infolist():
            n = Path(i.filename).name
            if not i.is_dir() and (n == "llama-server.exe" or n.lower().endswith(".dll") or n.upper().startswith("LICENSE")):
                (tmp / n).write_bytes(z.read(i))
    shutil.rmtree(d / "player", ignore_errors=True)
    os.replace(tmp, d / "player")
    p.unlink()


def drop(S):
    """Takes the model off the disk. The person's own recordings stay."""
    if not LOCK.acquire(blocking=False):
        raise S.Oops("The voice is working right now. Try again when it is finished.")
    try:
        shutil.rmtree(mdir(S), ignore_errors=True)
    finally:
        LOCK.release()
    return state(S)


# ---------- whose voice ----------
def home(S):
    return S.DATA / "my voices"


def mine(S):
    l = []
    for f in home(S).glob("*/meta.json"):
        try:
            m = json.loads(f.read_text("utf8"))
            if re.fullmatch(r"[0-9a-f]{12}", m["id"]) and f.parent.name == m["id"] and (f.parent / "voice.wav").is_file():
                l.append(m)
        except (OSError, ValueError, KeyError, TypeError):
            continue
    return sorted(l, key=lambda m: (-len(acted_by(S, "my:" + m["id"])), m.get("added") or 0))        # the one that knows the most feelings comes first


def state(S):
    return {"ready": have(S), "gb": GB, "busy": GETTING.locked(), "voices": [{"id": "my:" + m["id"], "name": m["name"], "mine": 1, "note": m.get("note", "")} for m in mine(S)] + [{"id": k, "name": n, "mine": 0} for k, (n, _) in READY.items()],
            "words": [{k: e[k] for k in ("id", "word", "say", "voice") if e.get(k)} for e in taught(S)]}


def find(S, v):
    """The recording that is copied, and a mark that changes with it."""
    v = str(v or "")
    if v in READY:
        return HERE / "voices" / READY[v][1], v + "2"
    m = next((m for m in mine(S) if "my:" + m["id"] == v), None)
    if not m:
        raise S.Oops("That voice isn't in Rodiversal anymore. Pick another one.")
    return home(S) / m["id"] / "voice.wav", v


def loud(x, n=960):
    """How loud every 20 milliseconds are, in dB."""
    m = len(x) // n
    return 20 * np.log10(np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1)) + 1e-6) if m else np.zeros(0) - 99


def read(p):
    with wave.open(p if hasattr(p, "read") else str(p)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768
        return x.reshape(-1, w.getnchannels()).mean(1), w.getframerate()


def write(p, x, rate=RATE):
    with wave.open(p if hasattr(p, "write") else str(p), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def add(S, t, name, job):
    """A new voice from a recording of someone reading for 10 to 30 seconds. Long pauses are cut, and it gets an even loudness."""
    v = uuid.uuid4().hex[:12]
    d = home(S) / v
    try:
        job.update(note="Listening to your recording", progress=.2)
        d.mkdir(parents=True)
        try:
            S.ff(["-i", t, "-t", 120, "-vn", "-ac", 1, "-af", "highpass=f=50,loudnorm=I=-18:TP=-2,aresample=48000,silenceremove=stop_periods=-1:stop_duration=0.55:stop_threshold=-42dB", "-map_metadata", -1, "-fflags", "+bitexact", "-c:a", "pcm_s16le", d / "voice.wav"])
        except RuntimeError:
            raise S.Oops("That file has no voice I can read. Use a recording such as an MP3, M4A, WAV or a video.")
        x, _ = read(d / "voice.wav")
        x = x[:28 * RATE]
        l = loud(x)
        if len(l) and np.percentile(l, 90) < -45 or (l > -40).sum() * .02 < 5:
            raise S.Oops("That recording is too short or too quiet. Read out loud for about 15 seconds, close to the microphone.")
        end = np.where(l > -40)[0][-1] + 8
        write(d / "voice.wav", x[:(end + 1) * 960])
        note = "There is some noise behind the voice. A quieter room makes it sound better." if np.percentile(l, 85) - np.percentile(l, 4) < 20 else ""
        m = {"id": v, "name": re.sub(r"\s+", " ", str(name or "")).strip()[:40] or "My voice", "added": time.time(), "note": note}
        S.write_json(d / "meta.json", m)
        return {**state(S), "added": "my:" + v, "note": note}
    except BaseException:
        shutil.rmtree(d, ignore_errors=True)
        raise
    finally:
        Path(t).unlink(missing_ok=True)


def acted_by(S, v):
    """What is known about the feelings somebody recorded for their own voice: {feeling: numbers}. Empty when there is only the one recording."""
    try:
        q = json.loads((home(S) / str(v).removeprefix("my:") / "acting.json").read_text("utf8")) if str(v).startswith("my:") else {}
        return {k: g for k, g in q.items() if k in FEEL and g.get("hz") and len(g.get("color") or []) == 24}
    except (OSError, ValueError, AttributeError):
        return {}


def teach(S, v, k, f, words="", keep=26):
    """One recording in which the owner of the voice acts one feeling. The file itself is only read. words: what was said in it."""
    d = home(S) / str(v).removeprefix("my:")
    if not (d / "meta.json").is_file() or k not in FEEL:
        raise S.Oops("That voice or that feeling isn't there.")
    t = S.TMP / f"{uuid.uuid4().hex}.wav"
    try:
        S.ff(["-i", f, "-vn", "-ac", 1, "-af", "highpass=f=60,afftdn=nr=10:nf=-52:tn=1", "-ar", RATE, "-map_metadata", -1, "-fflags", "+bitexact", "-c:a", "pcm_s16le", t])
        x = calm(trim(read(t)[0]), .7)
        if len(x) < 4 * RATE:
            raise S.Oops("That recording is too short or too quiet.")
        l, stops, n = loud(x), {"short": [], "long": []}, 0
        for i, still in enumerate(l < np.percentile(l, 95) - 27):
            if still:
                n += 1
                continue
            if 5 <= n < i:
                stops["long" if n * .02 >= .3 else "short"].append(n * .02)
            n = 0
        g = acting(x, words)
        g["pause"] = round(float(np.median(stops["long"])), 2) if len(stops["long"]) > 2 else 0      # between two sentences
        g["comma"] = round(float(np.median(stops["short"])), 2) if len(stops["short"]) > 1 else 0
        g["pace"] = round(len(letters(words)) / max(1, len(x) / RATE - sum(stops["long"])), 1) if words else 0      # letters in a second, with the small stops inside a sentence
        cut = len(x)
        if cut > keep * RATE:          # the end of a long one, but never in the middle of a word
            z = [i for i in range(int(.6 * keep * 50), int(keep * 50)) if l[i] < np.percentile(l, 95) - 27]
            cut = (z[-1] + 1) * 960 if z else keep * RATE
        write(d / f"{k}.wav", x[:cut])
        if k == "tell":
            write(d / "voice.wav", x[:cut])
    finally:
        t.unlink(missing_ok=True)
    try:
        q = json.loads((d / "acting.json").read_text("utf8"))
    except (OSError, ValueError):
        q = {}
    S.write_json(d / "acting.json", {**q, k: g})
    return g


def remove(S, v):
    p, _ = find(S, v)
    if v in READY:
        raise S.Oops("The ready-made voices stay.")
    shutil.rmtree(p.parent, ignore_errors=True)
    with LISTS:
        if any("my:" + str(e.get("voice")) == v for e in taught(S)):
            S.write_json(home(S) / "words.json", [e for e in taught(S) if "my:" + str(e.get("voice")) != v])
    return state(S)


# ---------- words a voice was taught ----------
LIST, LISTS = {}, threading.RLock()


def taught(S):
    """The words somebody taught the voices. Each one has the person's own recording of it, or another spelling that sounds right."""
    f = home(S) / "words.json"
    try:
        at = f.stat().st_mtime_ns
        if LIST.get("at") != (str(f), at):
            l = json.loads(f.read_text("utf8"))
            LIST.update(at=(str(f), at), l=[e for e in l if isinstance(e, dict) and letters(str(e.get("word") or "")) and (e.get("say") or e.get("file"))])
        return LIST["l"]
    except (OSError, ValueError, TypeError):
        return []


def pattern(word, tail=False):
    """Finds a taught word in a text. A sound that is drawn out, as in Tahooo, may be longer or shorter there, but Taho is another word.
    tail: a small ending may hang on it, as in paika-ikang or siya't."""
    out = []
    for w in word.split():
        w = w.strip("\"'“”‘’()[].,;:!?…*")
        if w:
            out.append("".join(re.escape(m[1]) + ("{2,}" if len(m[0]) > 2 else re.escape(m[1]) * (len(m[0]) - 1)) for m in re.finditer(r"(.)\1*", w)))
    return re.compile(r"(?<![\w-])(?:" + r"[\s,.!?…\"“”]+".join(out) + ")" + (r"(ng|g|['’](?:t|y|ng|g|n))?" if tail else "()") + r"(?![\w-])", re.I)


def known(S, v, t):
    """Where taught words stand in a line: (first letter, behind the last letter, the lesson, a small ending). A recording belongs to the voice of
    the person who made it. A spelling helps every voice, and only in Tagalog, because the same letters can be an English word."""
    out, v = [], str(v or "")
    for e in sorted(taught(S), key=lambda e: (not e.get("file"), -len(e["word"]))):
        if e.get("file") and ("my:" + str(e.get("voice")) != v or not (home(S) / str(e["voice"]) / "words" / e["file"]).is_file()):
            continue
        if not e.get("file") and tongue(t) != "tl":
            continue
        for m in pattern(e["word"], not e.get("file")).finditer(t):
            if all(m.end() <= a or m.start() >= b for a, b, *_ in out):
                out.append((m.start(), m.end(), e, m[1] or ""))
    return sorted(out, key=lambda q: q[0])


def lessons(S, v, t):
    """The signs of the lessons a line depends on. A new lesson means that the line is read again. Empty for nearly every line."""
    return [f"{e['word']}={e['say']}" if e.get("say") else e["id"] for *_, e, _ in known(S, v, t)] if is_mine(v) else []


def told(S, v, t, line=None):
    """A line the way the voice gets it: taught words in the spelling that sounds right. The subtitles keep the real one."""
    out, at = "", 0
    for a, b, e, z in known(S, v, t) if tongue(line or t) == tongue(t) else ():
        if e.get("say"):
            s = e["say"]
            out += t[at:a] + (s[:1].upper() + s[1:] if t[a:a + 1].isupper() else s) + z
            at = b
    return out + t[at:]


def learn(S, v, word, f=None, say="", job=None):
    """A voice is taught a word: with the person's own recording of it, best for a shout, a call or a name, or with another spelling that sounds
    right, such as bukás. The same word again replaces the lesson before."""
    word = re.sub(r"\s+", " ", str(word or "")).strip()[:80]
    if not letters(word):
        raise S.Oops("Say which word it is first.")
    e, old = {"id": uuid.uuid4().hex[:8], "word": word, "added": time.time()}, None
    if f is not None:
        src, _ = find(S, v)
        if v in READY:
            raise S.Oops("A recording can only be taught to your own voice. A ready-made voice would sound like somebody else in the middle of a sentence.")
        x = sound(S, f, "highpass=f=60,afftdn=nr=8:nf=-52:tn=1")
        x = word_of(x)
        if not .12 * RATE < len(x) < 15 * RATE:
            raise S.Oops("I couldn't find the word in that recording. Record only the word or the line, close to the microphone.")
        d = src.parent / "words"
        d.mkdir(exist_ok=True)
        e.update(voice=v.removeprefix("my:"), file=e["id"] + ".wav", dur=round(len(x) / RATE, 3))
        if len(word.split()) > 1:
            e["words"] = times(word, listen(S, x, word, job if job is not None else {}), len(x) / RATE)[0]
        write(d / e["file"], x)
    else:
        e["say"] = re.sub(r"[^\w\s,.'’-]", "", re.sub(r"\s+", " ", str(say or ""))).strip()[:120]
        if not letters(e["say"]):
            raise S.Oops("Write how it sounds first.")
    mark = lambda w: pattern(w.lower()).pattern
    with LISTS:
        l = [dict(q) for q in taught(S)]
        same = [q for q in l if mark(q["word"]) == mark(word) and bool(q.get("file")) == bool(e.get("file")) and q.get("voice") == e.get("voice")]
        home(S).mkdir(parents=True, exist_ok=True)
        S.write_json(home(S) / "words.json", [q for q in l if q not in same] + [e])
        for q in same:
            if q.get("file"):
                (home(S) / q["voice"] / "words" / q["file"]).unlink(missing_ok=True)
    return e


def unlearn(S, i):
    """Takes a lesson out of the list. Lines with that word are read the usual way again."""
    with LISTS:
        l = [dict(q) for q in taught(S)]
        for q in l:
            if q["id"] == i and q.get("file"):
                (home(S) / q["voice"] / "words" / q["file"]).unlink(missing_ok=True)
        S.write_json(home(S) / "words.json", [q for q in l if q["id"] != i])
    return state(S)


def sound(S, f, how="anull"):
    t = S.TMP / f"{uuid.uuid4().hex}.wav"
    try:
        S.ff(["-i", f, "-vn", "-ac", 1, "-af", how, "-ar", RATE, "-map_metadata", -1, "-fflags", "+bitexact", "-c:a", "pcm_s16le", t])
        return read(t)[0].copy()
    except RuntimeError:
        raise S.Oops("That file has no voice I can read. Use a recording such as an MP3, M4A, WAV or a video.")
    finally:
        t.unlink(missing_ok=True)


def word_of(x):
    """The word alone, without the silence and the clicks of the button around it."""
    l = loud(x, 240)
    if not len(l) or np.percentile(l, 95) < -48:
        return x[:0]
    runs, a = [], None
    for i, on in enumerate([*(l > np.percentile(l, 95) - 30), False]):
        if on and a is None:
            a = i
        elif not on and a is not None:
            runs.append((a, i))
            a = None
    main = max(runs, key=lambda r: float((10 ** (l[r[0]:r[1]] / 10)).sum()))
    a, b = main
    for p, q in reversed([r for r in runs if r[1] <= main[0]]):
        if a - p > 200 and q - p < 12 or a - q > 180:       # a click, or something long before the word
            break
        a = p
    for p, q in [r for r in runs if r[0] >= main[1]]:
        if p - b > 180:
            break
        b = q
    y = x[max(0, a - 3) * 240:(b + 6) * 240].copy()
    n = min(480, len(y) // 4)
    y[:n] *= np.linspace(0, 1, n)
    y[-n:] *= np.linspace(1, 0, n)
    return y


def felt(x):
    """How loud a sound is to an ear, in dB. Low tones count less there than in the numbers, so a deep call isn't too quiet next to normal speech."""
    if len(x) < RATE // 20:
        return -99.0
    n = len(x) + RATE // 2
    z = np.exp(-2j * np.pi * np.arange(n // 2 + 1) / n)
    h = (1.53512485958697 - 2.69169618940638 * z + 1.19839281085285 * z ** 2) / (1 - 1.69065929318241 * z + .73248077421585 * z ** 2) * (1 - 2 * z + z ** 2) / (1 - 1.99004745483398 * z + .99007225036621 * z ** 2)
    y = np.fft.irfft(np.fft.rfft(x, n) * h, n)[:len(x)]
    l = loud(y, min(4800, len(y)))
    return float(10 * np.log10(np.mean(10 ** (l[l > l.max() - 12] / 10))))


def around(l, w, i, j, quiet):
    """The silence before and after some words of a line, in steps of 5 milliseconds. A t at the end of a word has a small silence of its own, so
    the one that counts is long and lies right before the next word. Where the voice went on without a stop, it is the softest moment there."""
    n, mid = len(l), lambda q: int((q["a"] + q["b"]) * 100)

    def still(lo, hi, near):
        best, a = None, None
        for k in range(max(0, lo), min(n, hi) + 1):
            on = k < min(n, hi) and l[k] < quiet
            if on and a is None:
                a = k
            elif not on and a is not None:
                if k - a >= 12:
                    best = max(best or (-1e9, 0, 0), (min(k - a, 60) - .8 * abs(k - near * 200), a, k))
                a = None
        return best and best[1:]

    def softest(at):
        k = min(range(max(0, min(n - 1, at - 10)), max(1, min(n, at + 10))), key=lambda k: l[k])
        return k, k
    loud_at = np.where(l >= quiet)[0]
    first, last = (int(loud_at[0]), int(loud_at[-1]) + 1) if len(loud_at) else (0, n)
    before = (0, first) if not i else still(mid(w[i - 1]), mid(w[i]), w[i]["a"]) or softest(int(w[i]["a"] * 200))
    after = (last, n) if j + 1 == len(w) else still(mid(w[j]), mid(w[j + 1]), w[j + 1]["a"]) or softest(int(w[j]["b"] * 200))
    return before, (max(after[0], before[1] + 1), max(after[1], before[1] + 1))


def put_in(S, v, x, w, t, gains):
    """The person's own recordings go where the voice said those words. The silence around them stays, up to half a second, so the line keeps its
    rhythm. gains: how much louder the voice is there, one number for each word."""
    at = [m.span() for m in re.finditer(r"\S+", t)]
    if len(at) != len(w):
        return x, w
    w = [dict(q) for q in w]
    for a, b, e, _ in reversed([q for q in known(S, v, t) if q[2].get("file")]):
        l = loud(x, 240)
        k = [i for i, (p, q) in enumerate(at) if p < b and q > a]
        i, j = k[0], k[-1]
        (p0, p1), (q0, q1) = around(l, w, i, j, np.percentile(l, 95) - 27)
        y = read(home(S) / e["voice"] / "words" / e["file"])[0]
        rest = np.concatenate([x[:p0 * 240], x[q1 * 240:]])
        near = felt(rest) if len(rest) > RATE else felt(x[p1 * 240:q0 * 240])
        y = y * 10 ** ((near - felt(y) + gains[i] + (1.5 if "!" in t[a:b + 2] else 0)) / 20)
        y = y * min(1, .94 / max(.01, float(np.abs(y).max())))
        left, right = x[:p0 * 240].copy(), x[q1 * 240:].copy()
        for z, still, way in ((left[-240:], p1 > p0, (1, 0)), (right[:240], q1 > q0, (0, 1))):       # a soft cut where the voice went on without a stop
            if len(z) and not still:
                z *= np.linspace(*way, len(z))
        hush = []
        for p, q, least in ((p0, p1, .12 if i and re.search(r"[,.:;!?…][\"”’')]*$", t[slice(*at[i - 1])]) else 0), (q0, q1, .25 if j + 1 < len(w) and re.search(r"[.!?…][\"”’')]*$", t[slice(*at[j])]) else 0)):
            z, most = x[p * 240:q * 240], RATE // 2
            z = np.concatenate([z[:most // 2], z[-most // 2:]]) if len(z) > most else z
            hush.append(np.concatenate([z, np.zeros(max(0, int(least * RATE) - len(z)), np.float32)]))
        x = np.concatenate([left, hush[0], y, hush[1], right]).astype(np.float32)
        s, n, late = (len(left) + len(hush[0])) / RATE, len(y) / RATE, (len(left) + len(hush[0]) + len(y) + len(hush[1])) / RATE - q1 * 240 / RATE
        own = e.get("words") if len(e.get("words") or []) == j - i + 1 else [{"a": n * g / (j - i + 1), "b": n * (g + 1) / (j - i + 1)} for g in range(j - i + 1)]
        for g in range(i):
            w[g].update(a=round(min(w[g]["a"], s - .04), 3), b=round(min(w[g]["b"], s), 3))
        for g in range(i, j + 1):
            w[g].update(a=round(s + own[g - i]["a"], 3), b=round(s + own[g - i]["b"], 3))
        for g in range(j + 1, len(w)):
            a1 = max(w[g]["a"] + late, s + n)
            w[g].update(a=round(a1, 3), b=round(max(w[g]["b"] + late, a1 + .04), 3))
    return x, w


# ---------- speaking ----------
def tie(p):
    """If Rodiversal is closed or crashes, Windows closes the voice program with it. It would keep a lot of memory otherwise."""
    if os.name != "nt":
        return None
    k = ctypes.WinDLL("kernel32", use_last_error=True)
    k.CreateJobObjectW.restype = ctypes.c_void_p
    k.CreateJobObjectW.argtypes = [ctypes.c_void_p, ctypes.c_wchar_p]
    k.SetInformationJobObject.argtypes = [ctypes.c_void_p, ctypes.c_int, ctypes.c_void_p, ctypes.c_uint32]
    k.AssignProcessToJobObject.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
    k.CloseHandle.argtypes = [ctypes.c_void_p]
    j = k.CreateJobObjectW(None, None)
    info = (ctypes.c_byte * 144)()          # JOBOBJECT_EXTENDED_LIMIT_INFORMATION on 64 bit, everything zero but the flag
    ctypes.c_uint32.from_buffer(info, 16).value = 0x2000        # KILL_ON_JOB_CLOSE
    if j and k.SetInformationJobObject(j, 9, info, 144) and k.AssignProcessToJobObject(j, int(p._handle)):
        return lambda: k.CloseHandle(j)
    return None


class Speaker:
    """The model, open for as long as there are lines to read. Only this program can talk to it: it has its own key, new every time."""
    def __init__(self, S, halt):
        self.S, self.halt, self.key, self.untie = S, halt, secrets.token_hex(24), None

    def __enter__(self):
        d = mdir(self.S)
        with socket.socket() as q:
            q.bind(("127.0.0.1", 0))
            self.port = q.getsockname()[1]
        self.log = open(self.S.TMP / f"{uuid.uuid4().hex}.log", "w+b")
        n = max(2, min(8, (os.cpu_count() or 4) // 2))
        self.p = subprocess.Popen([str(d / "player/llama-server.exe"), "-m", str(d / FILES[1][0]), "-mm", str(d / FILES[2][0]), "-dev", "none", "-mmdev", "none", "-t", str(n), "-np", "1", "-c", "4096", "--host", "127.0.0.1", "--port", str(self.port), "--no-webui"],
                                  cwd=d / "player", stdin=subprocess.DEVNULL, stdout=self.log, stderr=self.log, env={**os.environ, "LLAMA_API_KEY": self.key}, **self.S.NOWIN)
        try:
            self.untie = tie(self.p)
            t = time.time()
            while True:
                self.halt()
                try:
                    with urllib.request.urlopen(f"http://127.0.0.1:{self.port}/health", timeout=3):
                        return self
                except OSError:
                    if self.p.poll() is not None or time.time() - t > 240:
                        raise self.sorry()
                    time.sleep(.4)
        except BaseException:
            self.__exit__()
            raise

    def __exit__(self, *a):
        if self.p.poll() is None:
            self.p.kill()
            self.p.wait(10)
        if self.untie:
            self.untie()
        n = self.log.name
        self.log.close()
        Path(n).unlink(missing_ok=True)

    def sorry(self):
        self.log.seek(0)
        print("voice program:", self.log.read()[-2500:].decode("utf8", "replace"))
        return self.S.Oops("The voice stopped working. It needs about 5 GB of free memory, so close programs you don't need and try again.")

    def say(self, text, ref, seed, tick, hard=3.5):       # hard: how closely the direction is followed
        """One line. It runs beside this, so Stop works in the middle of a line and the bar keeps moving."""
        box, t0 = {}, time.time()

        def ask():
            try:
                q = urllib.request.Request(f"http://127.0.0.1:{self.port}/tts", json.dumps({"input": text, "speaker_ref_b64": ref, "seed": seed, "cfg_scale": hard, "response_format": "wav"}).encode(), {"Authorization": "Bearer " + self.key, "Content-Type": "application/json"})
                with urllib.request.urlopen(q, timeout=1200) as u:
                    box["wav"] = u.read()
            except Exception as e:
                box["bad"] = e
        th = threading.Thread(target=ask, daemon=True)
        th.start()
        while th.is_alive():
            th.join(.5)
            self.halt()
            tick(min(.97, (time.time() - t0) / max(3, len(text) * PACE[0])))
        if "wav" not in box:
            print("voice:", repr(box.get("bad")))
            raise self.sorry()
        PACE[0] = min(3, max(.05, .6 * PACE[0] + .4 * (time.time() - t0) / max(20, len(text))))
        x, rate = read(io.BytesIO(box["wav"]))
        return np.interp(np.arange(int(len(x) * RATE / rate)) * rate / RATE, np.arange(len(x)), x).astype(np.float32) if rate != RATE else x


def pieces(t, most=230):
    """Very long lines are read in parts, cut after a sentence."""
    out = [""]
    for s in re.split(r"(?<=[.!?…])\s+", t):
        while len(s) > most * 1.6:
            k = s.rfind(" ", 0, most) if " " in s[:most] else most
            k = max(k, s.rfind(", ", 0, most) + 1)
            out.append(s[:k].strip())
            s = s[k:].strip()
        if out[-1] and len(out[-1]) + len(s) > most:
            out.append("")
        out[-1] = (out[-1] + " " + s).strip()
    return [p for p in out if p]


# A voice copies the melody of the recording it hears, much more than any direction. So there is one recording for each feeling:
# the direction, and what is said in it.
FEEL = {
    "tell": ("telling a story to a friend, relaxed, lively and natural, with a smile", "Isang umaga, sumakay ako ng jeep papunta sa palengke. Katulad ng dati, siksikan at maingay. Pero may kakaiba noong araw na iyon."),
    "happy": ("laughing with joy, bright and high voice, very cheerful", "Ang ganda ng araw na ito! Kumpleto ang buong pamilya, at ang sarap ng luto ni Nanay. Sana ganito palagi!"),
    "excited": ("thrilled and overjoyed, shouting with excitement, the voice jumps up high", "Hala, nanalo ako! Totoo ba ito? Grabe, ang saya-saya ko! Sa wakas, natupad din ang pangarap ko!"),
    "shocked": ("shocked, gasping in disbelief, the voice rises sharply", "Ano?! Hindi puwede! Ikaw pala iyon? Paano nangyari ito? Hindi ako makapaniwala!"),
    "scared": ("crying out in fear, high shaking voice, panicking, out of breath", "Hala, ano 'yon? May tao ba riyan? Huwag kang lalapit! Diyos ko, may gumagalaw sa dilim!"),
    "worried": ("worried and tense, unsure, the voice goes up at the end", "Bakit wala pa siya? Gabi na, at hindi niya sinasagot ang tawag ko. Baka may nangyaring masama."),
    "suspense": ("telling a mystery, low and hushed, slow, building tension", "Dahan-dahan akong lumapit sa pinto. Tahimik ang buong bahay. Tapos, may narinig akong boses."),
    "sad": ("sobbing, the voice is weak, shaking and breaking, slow, long sighs", "Hindi na siya bumalik, anak. Araw-araw, naghintay ako sa may pinto. Miss na miss ko na siya."),
    "tender": ("deeply moved, soft and loving, with a smile in the voice", "Salamat sa lahat, anak. Hindi ko ito makakalimutan kailanman. Mahal na mahal kita."),
    "angry": ("furious, loud and hard, spitting out the words", "Tama na! Ilang beses mo na akong niloko! Umalis ka na rito, at huwag ka nang babalik!"),
    "funny": ("teasing and playful, holding back laughter, the voice bounces up and down", "Ay naku, siya pa talaga ang nagalit! Eh siya nga ang umubos ng ulam! Hay, iba ka talaga, pare!"),
    "begging": ("begging and crying, desperate, the voice breaks and rises", "Parang awa mo na, huwag mo kaming iwan! Gagawin ko ang lahat. Bigyan mo lang ako ng isa pang pagkakataon!"),
    "kilig": ("giddy and in love, holding in a squeal, the voice jumps up", "Hala, tiningnan niya ako! Nakita mo ba iyon? Diyos ko, ang init ng mukha ko! Kinikilig talaga ako!"),
    "shy": ("shy and embarrassed, small and soft voice, hesitating", "Ah, eh, pasensya na po. Akala ko po kasi, para sa akin. Nakakahiya naman po sa inyo."),
    "relieved": ("deeply relieved, letting out a long breath, the voice sinks and relaxes", "Hay, salamat sa Diyos! Nandito ka lang pala. Kanina pa kita hinahanap, akala ko kung ano na."),
    "hurt": ("quietly hurt, pretending it is fine, flat and low, a lump in the throat", "Ayos lang. Sanay naman ako. Kaarawan ko kahapon, pero walang nakaalala. Kahit ikaw, nakalimutan mo."),
    "menacing": ("cold and threatening, low and slow, very sure of himself", "Akala mo ba, makakatakas ka? Alam ko kung saan ka nakatira. Bibigyan kita ng isang linggo. Isang linggo lang."),
    "proud": ("proud and strong, chest out, warm and firm", "Anak ko iyan! Siya ang unang nakatapos sa pamilya namin. Mahirap lang kami, pero marangal."),
    "tired": ("exhausted and giving up, slow, heavy, with sighs", "Hay, pagod na pagod na ako. Buong araw akong naglakad, pero wala pa rin. Siguro, hanggang dito na lang ako."),
    "hurry": ("in a great hurry, out of breath, fast and urgent", "Bilis, aalis na ang bus! Nasaan ang tiket mo? Kunin mo na, dali! Tabi po, padaan po!"),
    "lesson": ("speaking from the heart, slow, warm and sincere", "Ang pera, kikitain pa. Pero ang oras na kasama mo sila, hindi na bumabalik. Kaya tawagan mo na siya ngayon.")}
# when each one fits, for the writer of a script
FITS = {"tell": "plain storytelling, the usual one", "happy": "glad, laughing", "excited": "overjoyed, shouting with joy", "shocked": "cannot believe it", "scared": "afraid, panicking", "worried": "something may be wrong", "suspense": "slow and low, something is about to happen", "sad": "loss, close to tears", "tender": "love, comfort, thanks",
        "angry": "furious, shouting", "funny": "teasing, making fun", "begging": "pleading, desperate, asking for mercy or help", "kilig": "a crush, giddy and in love", "shy": "embarrassed, unsure, polite", "relieved": "the danger is over", "hurt": "disappointed, says it is fine but it is not", "menacing": "a calm threat, the villain", "proud": "honor, a parent about a child",
        "tired": "exhausted, giving up", "hurry": "no time left, running", "lesson": "what the story means, from the heart"}
QUICK, SLOW = ("excited", "shocked", "scared", "angry", "funny", "hurry", "kilig"), ("suspense", "sad", "tender", "hurt", "tired", "lesson", "menacing")
LOUDER = {"excited": 1.5, "shocked": 1.5, "angry": 1.5, "scared": 1, "hurry": 1, "begging": 1, "kilig": .5, "happy": .5, "worried": -1, "shy": -1.5, "lesson": -1, "hurt": -1.5, "tired": -1.5, "tender": -2, "sad": -2, "suspense": -2.5}      # dB. A whisper that is as loud as a shout has no feeling left
FAST = 15.0     # letters in a second. A part that is read faster is slowed down, at most by a fifth


def phrases(t):
    """A line without directions. Short sentences stay together, because that is how people talk."""
    out = []
    for s in re.findall(r"\S.*?(?:[.!?…]+[\"”’')\]]*(?=\s|$)|$)", t):
        if out and (len(out[-1]) + len(s) < 110 or len(letters(s)) < 4):
            out[-1] += " " + s
        else:
            out.append(s)
    return [{"words": s, "feeling": "tell", "how": "", "pause": .6 if "…" in s[-3:] or s.rstrip("\"”’')").endswith("...") else .45} for s in out]


def acted(t, parts):
    """The directions for a line, when they really are for these words. Otherwise the line is read sentence by sentence."""
    out = []
    for p in parts if isinstance(parts, list) else []:
        s = re.sub(r"\s+", " ", str(p.get("words") or "").replace("*", "")).strip() if isinstance(p, dict) else ""
        if letters(s):
            q = p.get("pause")
            out.append({"words": s, "feeling": p.get("feeling") if p.get("feeling") in FEEL else "tell", "how": re.sub(r"[^A-Za-z ,'-]", "", str(p.get("how") or "")).strip()[:160], "pause": min(.9, max(.2, float(q))) if isinstance(q, (int, float)) and not isinstance(q, bool) else .45})
    return out if out and letters("".join(p["words"] for p in out)) == letters(t) else phrases(t)


def slower(S, x, t, most=FAST):
    """Short sentences are often rushed. The pitch stays the same."""
    k = len(letters(t)) / max(.2, len(x) / RATE - .24)
    if k <= most:
        return x
    a, b = S.TMP / f"{uuid.uuid4().hex}.wav", S.TMP / f"{uuid.uuid4().hex}.wav"
    try:
        write(a, x)
        S.ff(["-i", a, "-af", f"atempo={max(.8, most / k):.3f}", "-ar", RATE, b])
        return read(b)[0]
    finally:
        a.unlink(missing_ok=True)
        b.unlink(missing_ok=True)


def calm(x, most=.55):
    """A silence inside a part that is too long is made shorter."""
    l, keep, n = loud(x), np.ones(len(x), bool), 0
    for i, q in enumerate(list(l < l.max() - 34) + [False] if len(l) else []):
        if q:
            n += 1
            continue
        if n * .02 > most:
            m = i - n // 2
            c = n - int(most / .02)
            keep[(m - c // 2) * 960:(m - c // 2 + c) * 960] = False
        n = 0
    return x[keep]


def trim(x):
    """No silence at the ends, and every line as loud as the others."""
    l = loud(x)
    k = np.where(l > max(-50, l.max() - 38))[0] if len(l) else []
    if not len(k):
        return x[:0]
    x = x[max(0, k[0] - 3) * 960:(k[-1] + 9) * 960].copy()
    l = loud(x)
    x *= 10 ** ((-18 - 10 * np.log10(np.mean(10 ** (l[l > l.max() - 25] / 10)))) / 20)
    m = np.abs(x).max()
    x = x * (.94 / m) if m > .94 else x
    n = min(480, len(x) // 4)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return x


# ---------- which word is heard when ----------
TAGALOG = set("ang ng nang mga sa na ay at ka ko mo ito iyan yan yung iyong niya nila namin natin kami kayo tayo siya hindi huwag wag kung kapag para lang naman ba po may mayroon wala isang dito diyan doon din rin pa kaya pero dahil ano paano bakit saan sino mas kasi talaga gusto puwede pwede bahay".split())


def tongue(t):
    w = re.findall(r"[a-zñ]+", t.lower())
    return "tl" if sum(q in TAGALOG for q in w) >= max(1, len(w) * .08) else "en"


def letters(t):
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", t.lower()).encode("ascii", "ignore").decode())


def times(text, heard, dur):
    """The words of the script with the times of what was heard. The listener spells some words differently, so letters are compared, not words."""
    W = text.split()
    a = [(c, i) for i, w in enumerate(W) for c in letters(w)]
    h = []
    for w in heard:
        s = letters(w["t"])
        h += [(c, w["a"] + (w["b"] - w["a"]) * i / len(s), w["a"] + (w["b"] - w["a"]) * (i + 1) / len(s)) for i, c in enumerate(s)]
    if not a:
        return [{"t": w, "a": 0.0, "b": round(dur, 3)} for w in W], 0
    A, B = "".join(c for c, _ in a), "".join(c for c, *_ in h)
    m = difflib.SequenceMatcher(None, A, B, autojunk=False)
    k = [(i.a + q, i.b + q) for i in m.get_matching_blocks() if i.size >= 2 for q in range(i.size)]
    if len(k) < 3:
        k, h = [(0, 0), (len(a) - 1, 1)], [("", .05, .1), ("", max(.1, dur - .25), max(.15, dur - .15))]
    else:
        if k[0][0] > 0:
            h.append(("", h[0][1], h[0][2]))
            k.insert(0, (0, len(h) - 1))
        if k[-1][0] < len(a) - 1:
            z = max(range(len(B)), key=lambda q: h[q][2])
            k.append((len(a) - 1, z))
    x = [i for i, _ in k]
    st = np.maximum.accumulate(np.interp(np.arange(len(a)), x, [h[j][1] for _, j in k]))
    en = np.maximum.accumulate(np.interp(np.arange(len(a)), x, [h[j][2] for _, j in k]))
    first, last = {}, {}
    for n, (_, i) in enumerate(a):
        first.setdefault(i, n)
        last[i] = n
    out, t = [], 0.0
    for i, w in enumerate(W):
        s, e = (float(st[first[i]]), float(en[last[i]])) if i in first else (t, t)
        s = min(max(s, out[-1]["a"] + .02 if out else 0), max(0, dur - .06))
        e = min(max(e, s + .06), dur)
        if out and out[-1]["b"] > s:
            out[-1]["b"] = round(max(out[-1]["a"] + .02, s), 3)
        out.append({"t": w, "a": round(s, 3), "b": round(e, 3)})
        t = e
    return out, m.ratio()


def listen(S, x, text, job):
    n = int(len(x) / 3)
    y = x[:n * 3].reshape(n, 3).mean(1)
    pad = np.zeros(4800, np.float32)
    with S.MLOCK:
        segs, _ = S.ears("small", job).transcribe(np.concatenate([y, pad]), language=tongue(text), word_timestamps=True, condition_on_previous_text=False)
        return [{"t": w.word.strip(), "a": float(w.start), "b": float(max(w.end, w.start + .04))} for s in segs for w in s.words or [] if w.word.strip()]


def in_feeling(S, v, src, ref, k, sp, job):
    """The recording of this voice in one feeling. The ready-made voices bring theirs. For the person's own voice each one is made
    once from their recording, when a script needs it, and stays with that voice."""
    f = HERE / "voices" / READY[v][1].removesuffix(".mp3") / f"{k}.mp3" if v in READY else src.parent / f"{k}.wav"
    if v not in READY and not f.is_file():
        how, words = FEEL[k]
        job.update(note=f"Learning how this voice sounds when it is {k}" if k not in ("tell", "suspense") else "Learning how this voice tells a story")
        for seed in (77, 21):
            x = trim(sp.say(f"({how}){words}", ref, seed, lambda f: None))
            if 4 < len(letters(words)) / max(.2, len(x) / RATE) < 22:
                write(f, calm(x))
                break
    if not f.is_file():
        return ref
    tmp = S.TMP / f"{uuid.uuid4().hex}.wav"
    try:
        S.ff(["-i", f, "-vn", "-ac", 1, "-ar", RATE, "-map_metadata", -1, "-fflags", "+bitexact", "-c:a", "pcm_s16le", tmp])
        return base64.b64encode(tmp.read_bytes()).decode()
    finally:
        tmp.unlink(missing_ok=True)


def pitch(x):
    """How high a voice speaks, in Hz: the distance between its overtones that catches the most sound, in the middle of all loud
    moments. It also works for a shout or a whisper, and isn't fooled by the tone an octave higher. 0 when there is too little voice."""
    n, q, k, got = 4096, np.arange(65, 480, 3.0), np.arange(1, 9), []
    parts = [x[i:i + n] for i in range(0, len(x) - n, 1200)]
    if len(parts) < 5:
        return 0.0
    power, hann, f = np.array([np.sqrt(np.mean(p ** 2)) for p in parts]), np.hanning(n), np.fft.rfftfreq(n, 1 / RATE)
    for p, a in zip(parts, power):
        if a > .3 * np.percentile(power, 90) and a > 1e-4:
            s = np.log1p(40 / a * np.abs(np.fft.rfft(p * hann)) / n)
            got.append(q[int(np.argmax(np.interp(q[:, None] * k, f, s).mean(1) - np.interp(q[:, None] * (k - .5), f, s).mean(1)))])
    return float(np.median(got)) if len(got) > 4 else 0.0

def melody(x, hz=0):
    """The height of the voice every 20 milliseconds, in half tones over 100 Hz. Only around the usual height, so a tone an octave off can't slip in."""
    y, r, out = x[:len(x) // 4 * 4].reshape(-1, 4).mean(1), RATE // 4, []
    hz = hz or pitch(x)
    if not hz or len(y) < 720:
        return np.zeros(0)
    a, b = max(20, int(r / (hz * 1.9))), min(200, int(r / (hz * .52)))
    for i in range(0, len(y) - 720, 240):
        f = y[i:i + 720] - y[i:i + 720].mean()
        if np.sqrt((f ** 2).mean()) < .012:
            continue
        c = np.correlate(f, f, "full")[719:]
        k = a + int(np.argmax(c[a:b]))
        if c[k] > .5 * c[0]:
            out.append(12 * np.log2(r / k / 100))
    return np.array(out)


def color(x):
    """The sound of a voice itself: how strong its low and high tones are while it speaks."""
    n = 2048
    p = [x[i:i + n] for i in range(0, len(x) - n, 960)]
    if not p:
        return np.zeros(24)
    e = np.array([np.sqrt(np.mean(q ** 2)) for q in p])
    s = np.array([np.abs(np.fft.rfft(q * np.hanning(n))) ** 2 for q, a in zip(p, e) if a >= .35 * np.percentile(e, 90)]).mean(0)
    f, h = np.fft.rfftfreq(n, 1 / RATE), 120 * 75 ** np.linspace(0, 1, 25)
    b = np.array([10 * np.log10(s[(f >= a) & (f < c)].mean() + 1e-12) if ((f >= a) & (f < c)).any() else np.nan for a, c in zip(h, h[1:])])
    b = np.where(np.isnan(b), np.nanmean(b), b)
    return b - b.mean()


def phrases_of(x, gap=.16):
    """What is said in one breath, from silence to silence."""
    l, out, a, n = loud(x), [], None, 0
    for i, still in enumerate([*(l < np.percentile(l, 95) - 27), True] if len(l) else []):
        if not still:
            a, n = i if a is None else a, 0
        elif a is not None:
            n += 1
            if n * .02 >= gap or i == len(l):
                out.append((a, i + 1 - n))
                a = None
    return [(p, q) for p, q in out if (q - p) * .02 >= .3]


def acting(x, words=""):
    """How somebody says something, in numbers: height, how far the melody moves in one breath, where it ends, speed, and the sound of the voice."""
    hz, rows, p = pitch(x), [], phrases_of(x)
    for a, b in p:
        m = melody(x[a * 960:b * 960], hz)
        if len(m) >= 14:
            z = max(3, len(m) // 4)
            rows.append((float(np.percentile(m, 94) - np.percentile(m, 6)), float(np.median(m[-z:]) - np.median(m[:z])), len(m)))
    talk, mid = sum(b - a for a, b in p) * .02, lambda k: float(np.average([r[k] for r in rows], weights=[r[2] for r in rows])) if rows else 0.0
    return {"hz": round(hz, 1), "range": round(mid(0), 2), "end": round(mid(1), 2), "rate": round(len(letters(words)) / talk, 2) if words and talk > .3 else 0, "color": [round(float(v), 2) for v in color(x)]}


def away(x, words, goal):
    """How far a take is from the way this person acts that feeling. 0 is just like them, under 3 is good."""
    q, s = acting(x, words), 0.0
    if q["hz"] and goal["hz"]:
        s += max(0, abs(12 * np.log2(q["hz"] / goal["hz"])) - 2) * .8
    if len(letters(words)) > 14 and goal["range"]:
        s += max(0, .8 * goal["range"] - q["range"]) * .7 + max(0, q["range"] - 1.7 * goal["range"]) * .3        # flat is worse than lively
    if q["rate"] and goal["rate"]:
        s += max(0, q["rate"] / goal["rate"] - 1.12) * 9 + max(0, .78 - q["rate"] / goal["rate"]) * 9
    return round(float(s + max(0, np.sqrt(np.mean((np.array(q["color"]) - goal["color"]) ** 2)) - 4.5) * .8), 2)


def too_high(x, normal):
    """Strong feelings lift a voice, but far above its own range it sounds like somebody else."""
    return bool(normal) and pitch(x) > min(2.4 * normal, 190 + .9 * normal)


def starts(t, parts):
    """The number of the first word of every part."""
    c, n, out = np.cumsum([len(letters(w)) for w in t.split()]), 0, [0]
    for p in parts[:-1]:
        n += len(letters(p["words"]))
        out.append(int(np.searchsorted(c, n)) + 1)
    return out


def breathe(x, w, parts, first, goals={}):
    """People stop where a thought ends, not in the middle of it. So a silence is as long as its comma or full stop asks for, and a
    name that is called follows at once, as in "Salamat, iho!". The pauses between the parts were chosen already, they stay."""
    l, runs, n = loud(x), [], 0
    if len(l) < 20 or len(w) < 2:
        return x, w
    for i, still in enumerate(l < l.max() - 32):
        if still:
            n += 1
            continue
        if 5 <= n < i:
            runs.append((i - n, i))
        n = 0
    mid = [(a["b"] + b["a"]) / 2 for a, b in zip(w, w[1:])]
    end = [re.sub(r"[\"”’')\]]+$", "", k["t"])[-1:] for k in w]
    out, moves, at = [], [], 0
    for a, b in runs:
        i = min(range(len(mid)), key=lambda i: abs(mid[i] - (a + b) * .01) - .15 * (end[i] in ",;:.!?…"))
        if i + 1 in first:
            continue
        k, c = parts[max(j for j, f in enumerate(first) if f <= i)]["feeling"], end[i]
        slow, own = k in SLOW, goals.get(k) or {}
        if c and c in ".!?…":
            lo, hi = (max(.24, .85 * own["pause"]), min(.75, 1.2 * own["pause"])) if own.get("pause") else (.3, .6 if slow else .5)      # as long as the person stops there themselves
        elif c and c in ":;":
            lo, hi = .15, .45
        elif c == "," and end[i + 1] and end[i + 1] in ",.!?…":
            lo, hi = 0, .3 if slow else .14
        else:
            lo, hi = (min(.2, .7 * own.get("comma", 0)), max(.45 if slow else .3, min(.5, 1.5 * own.get("comma", 0)))) if c == "," else (0, .12)
        have = (b - a) * .02
        want = min(max(have, lo), hi)
        if abs(have - want) < .03:
            continue
        p, q = int((a * .02 + min(have, want) / 2) * RATE), int((b * .02 - min(have, want) / 2) * RATE)
        y = x[at:p].copy()
        y[-240:] *= np.linspace(1, 0, len(y[-240:]))
        out += [y, np.zeros(int(max(0, want - have) * RATE), np.float32)]
        at = q
        moves.append((p / RATE, q / RATE, want - have))

    def new(s):
        d = 0
        for p, q, k in moves:
            if s >= q:
                d += k
            elif s > p:
                return p + d
        return s + d
    last = x[at:].copy()
    if moves:
        last[:240] *= np.linspace(0, 1, len(last[:240]))
    return np.concatenate([*out, last]).astype(np.float32), [{"t": k["t"], "a": round(new(k["a"]), 3), "b": round(max(new(k["b"]), new(k["a"]) + .02), 3)} for k in w]


def heard_right(text, heard, parts):
    """How much of each part was heard, from 0 to 1."""
    A, B = letters(text), "".join(letters(w["t"]) for w in heard)
    ok = np.zeros(len(A) + 1)
    for m in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
        if m.size >= 2:
            ok[m.a:m.a + m.size] = 1
    out, at = [], 0
    for p in parts:
        n = len(letters(p["words"]))
        out.append(float(ok[at:at + n].mean()) if n else 1.0)
        at += n
    return out


GOOD, TRIES = .74, 3


def speak(S, b, job, halt=lambda: None):
    """Lines of text in, one sound file per line out, with the time of every word. What was made is listened to, and a line that came out wrong is read again."""
    src, mark = find(S, b.get("voice"))
    speed = max(.7, min(1.4, float(b.get("speed") or 1)))
    lines = [re.sub(r"\s+", " ", str(t).replace("*", "")).strip()[:1500] for t in (b.get("lines") or [])[:120]]
    if not lines or not all(lines):
        raise S.Oops("Every scene needs words to read out loud.")
    if not have(S):
        raise S.Oops(f"This voice has to be downloaded once first ({GB} GB, free). Open One Hit Creator from the home page, pick the voice, and press Get this voice.")
    if own := acted_by(S, b.get("voice")):          # other recordings of the same voice sound different
        mark += "|" + hashlib.sha1(json.dumps(own, sort_keys=True).encode("utf8")).hexdigest()[:10]
    v = str(b["voice"])
    new = {t: lessons(S, v, t) for t in lines}
    plain = lambda t: hashlib.sha1("|".join([f"v2|{mark}|{speed:.2f}|{t}", *[q for q in new[t] if "=" in q]]).encode("utf8")).hexdigest()       # as the voice reads it alone
    own = {t: [q for q in new[t] if "=" not in q] for t in lines}
    key = lambda t: hashlib.sha1("|".join([plain(t), *own[t]]).encode("utf8")).hexdigest() if own[t] else plain(t)
    acts = b.get("acts") if isinstance(b.get("acts"), list) else []
    acts_of = {t: a for t, a in zip(lines, acts) if a}
    script = {t: acted(t, acts_of.get(t)) for t in lines}
    sign = lambda t: hashlib.sha1(json.dumps(script[t]).encode("utf8")).hexdigest()
    have_it = {a["tts"]: a for a in sorted(S.list_assets(), key=lambda a: a.get("added") or 0) if a.get("tts") and (S.MEDIA / a["id"] / a["file"]).is_file()}
    todo = list(dict.fromkeys(t for t in lines if key(t) not in have_it or t in acts_of and have_it[key(t)].get("acted") != sign(t)))      # the same words with other directions are read again
    for t in [t for t in todo if own[t] and plain(t) in have_it and (t not in acts_of or have_it[plain(t)].get("acted") == sign(t))]:      # it was read before, only the person's own words are missing in it
        a = have_it[plain(t)]
        x, w = put_in(S, v, sound(S, S.MEDIA / a["id"] / a["file"]), a.get("words") or [], t, lift(t, script[t]))
        have_it[key(t)] = store(S, x, w, t, key(t), sign(t))
        todo.remove(t)
    if todo:
        while not LOCK.acquire(timeout=1):
            halt()
            job.update(note="Waiting for another voice to finish")
        try:
            make(S, todo, script, sign, v, src, speed, key, have_it, job, halt)
        finally:
            LOCK.release()
    return [have_it[key(t)] for t in lines]


def lift(t, parts):
    """How much louder each word of a line is read, in dB."""
    first, n = starts(t, parts), len(t.split())
    return [LOUDER.get(parts[max(k for k, f in enumerate(first) if f <= i)]["feeling"], 0) for i in range(n)]


def stops(x, words, least=.45):
    """A sentence ends with a stop that can be heard, so nobody mixes up two of them. What is said behind a quote belongs to it, as in: "Tara na!" sabi niya."""
    out, at, more, ws = [], 0, 0.0, []
    for k, w in enumerate(words):
        ws.append({**w, "a": round(w["a"] + more, 3), "b": round(w["b"] + more, 3)})
        n = words[k + 1] if k + 1 < len(words) else None
        if not n or not re.search(r"[.!?…]+[\"”’')\]]*$", w["t"]) or re.match(r"[a-zñ]", n["t"]) or n["a"] - w["b"] >= least:
            continue
        i, j = max(at, int((w["b"] - .03) * RATE)), min(len(x), int((n["a"] + .03) * RATE))
        i, j = min(i, max(at, j - 480)), max(j, i + 480)
        q = np.convolve(x[i:j] ** 2, np.ones(240) / 240, "same") if min(j, len(x)) - i > 480 else np.zeros(1)
        m = int(np.argmin(q))         # the middle of the silence, so that no word loses its end
        loud_ = np.where(q > q[m] * 2 + 1e-9)[0]
        lo, hi = (int(loud_[loud_ < m].max()) + 1 if (loud_ < m).any() else 0), (int(loud_[loud_ > m].min()) if (loud_ > m).any() else len(q))
        cut, gap = min(len(x), i + (lo + hi) // 2), least - max(0, n["a"] - w["b"])
        e = min(240, max(1, (cut - at) // 2), max(1, (len(x) - cut) // 2))
        a, z = x[at:cut].copy(), x[cut:].copy()
        a[len(a) - e:] *= np.linspace(1, 0, e)
        z[:e] *= np.linspace(0, 1, e)
        x = np.concatenate([x[:cut], z])
        out += [a, np.zeros(int(gap * RATE), x.dtype)]
        at, more = cut, more + int(gap * RATE) / RATE
    return (np.concatenate([*out, x[at:]]) if out else x), ws


def store(S, x, w, t, key, sign):
    """A finished line goes to the person's files, with the time of every word."""
    x, w = stops(x, w)
    out = S.TMP / f"{uuid.uuid4().hex}.wav"
    try:
        write(out, x)
        a = S.ingest(out, re.sub(r'[\\/:*?"<>|]', "", " ".join(t.split()[:6])) + ".wav", {}, "voice")
    finally:
        out.unlink(missing_ok=True)
    a.update(tts=key, words=w, acted=sign)
    S.write_json(S.MEDIA / a["id"] / "meta.json", a)
    return a


def take(sp, q, k, how, refs, get, goals, normal, seed, tick, halt, spelled=""):
    """One part of a line, in one voice. When its owner acted this feeling, their recording leads: without a direction it comes out
    closest to them. It is read up to six times, and the take that sounds most like how they act stays. Voices without such
    recordings follow the direction, and a take that is far too high is read more calmly."""
    y, best, goal = None, None, goals.get(k)
    short = FEEL[k][0].split(",")[0]
    if goal:
        ways = ((k, "", 2.0), (k, f"{short}, {how}" if how else short, 2.0), *[(k, "", 2.0)] * 4)
    else:
        ways = ((k, ", ".join(filter(None, (FEEL[k][0], how))), 3.5), (k, short + ", in the same voice", 2.0), ("tell", FEEL[k][0], 3.5))
    for n, (voice, d, hard) in enumerate(ways):
        halt()
        z = trim(sp.say((f"({d})" if d else "") + (spelled or q), get(voice), seed + n * 37, tick, hard))
        if goal:
            m = away(z, q, goal) if len(z) > .25 * RATE else 99
            if best is None or m < best:
                y, best = z, m
            if best < 2.2 or n > 1 and best < 3.2:
                break
        else:
            y = z if y is None or 0 < pitch(z) < pitch(y) else y
            if not too_high(y, normal):
                break
    return y


def make(S, todo, script, sign, v, src, speed, key, have_it, job, halt):
    tmp = S.TMP / f"{uuid.uuid4().hex}.wav"
    try:
        S.ff(["-i", src, "-vn", "-ac", 1, "-ar", RATE, "-map_metadata", -1, "-fflags", "+bitexact", "-c:a", "pcm_s16le", tmp])
        ref, normal = base64.b64encode(tmp.read_bytes()).decode(), pitch(read(tmp)[0])
    finally:
        tmp.unlink(missing_ok=True)
    total, best, left = sum(map(len, todo)), {}, list(todo)
    refs, goals = {}, acted_by(S, v)
    ready = {}      # (line, part): how much of it was heard, and its sound. A good part is never read again
    job.update(note="Waking up the voice", progress=.01)
    for turn in range(TRIES):
        took, done = {}, sum(len(t) for t in todo if t not in left)
        with Speaker(S, halt) as sp:
            for n, t in enumerate(left):
                part = []
                for i, p in enumerate(l := script[t]):
                    k, still = p["feeling"], np.zeros(int(RATE * (p["pause"] - .18)), np.float32)     # every part already ends with a little silence

                    def get(k):
                        if k not in refs:
                            refs[k] = in_feeling(S, v, src, ref, k, sp, job)
                        return refs[k]
                    at = done + sum(len(q["words"]) for q in l[:i])
                    if ready.get((t, i), (0,))[0] >= GOOD:
                        part += [ready[t, i][1], still]
                        continue
                    say = f"Recording the voice, line {todo.index(t) + 1} of {len(todo)}" if not turn else "Reading a line again, to get it right"
                    x = []
                    for q in pieces(p["words"]):
                        y = take(sp, q, k, p["how"], refs, get, goals, normal, 11 + turn * 101 + n * 7 + i, lambda f, at=at, q=q: job.update(note=say, progress=.02 + .9 * min(1, (at + f * len(q)) / total) if not turn else .93), halt, told(S, v, q, t))
                        fast = min(FAST + 2 * (k in QUICK), 1.08 * goals[k]["pace"]) if goals.get(k, {}).get("pace") else FAST + 2 * (k in QUICK)      # never faster than the person themselves
                        x += ([np.zeros(int(RATE * .4), np.float32)] if x else []) + [calm(slower(S, y, q, fast)) if len(y) else y]
                    x = np.concatenate(x)
                    ready[t, i] = (0, x * min(10 ** (LOUDER.get(k, 0) / 20), .97 / max(.01, float(np.abs(x).max()) if len(x) else 1)))
                    part += [ready[t, i][1], still]
                done += len(t)
                took[t] = np.concatenate(part)
        for t in left:          # the voice program is closed by now, so there is memory to listen
            halt()
            job.update(note="Checking every word", progress=.94)
            x = took[t]
            dur = len(x) / RATE
            if dur < .2:
                continue
            heard = listen(S, x, t, job)
            w, same = times(t, heard, dur)
            at = k = 0
            for i, r in enumerate(heard_right(t, heard, script[t])):
                late = k < len(w) and w[k]['a'] - at > 1.3       # a stray sound and a silence before the words
                ready[t, i] = (0 if late else r, ready[t, i][1])
                same -= .3 if late else 0
                at += len(ready[t, i][1]) / RATE + script[t][i]['pause'] - .18
                k += len(script[t][i]['words'].split())
            if re.search(r"\d", t):         # "250" is heard as words or the other way round, so it can't match completely
                same += .12
            if not 3 < len(t) / max(.3, dur - sum(p["pause"] for p in script[t])) < 30:
                same -= .4
            if t not in best or same > best[t][0]:
                best[t] = (same, x, w)
        left = [t for t in left if t not in best or best[t][0] < GOOD and any(ready[t, i][0] < GOOD for i in range(len(script[t])))]
        if left:
            print("voice, not good yet:", [(round(best[t][0], 2) if t in best else 0, t[:60]) for t in left])
        else:
            break
    if lost := [t for t in todo if t not in best]:
        raise S.Oops("The voice couldn't read this line. Change a few words and try again: " + lost[0][:60])
    for t in todo:
        _, x, w = best[t]
        x, w = breathe(x, w, script[t], starts(t, script[t]), goals)
        if speed != 1:
            out = S.TMP / f"{uuid.uuid4().hex}.wav"
            try:
                write(out, x)
                x = sound(S, out, f"atempo={speed:.3f}")
            finally:
                out.unlink(missing_ok=True)
            w = [{"t": k["t"], "a": round(k["a"] / speed, 3), "b": round(k["b"] / speed, 3)} for k in w]
        x, w = put_in(S, v, x, w, t, lift(t, script[t]))
        have_it[key(t)] = store(S, x, w, t, key(t), sign(t))
