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
    return sorted(l, key=lambda m: m.get("added") or 0)


def state(S):
    return {"ready": have(S), "gb": GB, "busy": GETTING.locked(), "voices": [{"id": "my:" + m["id"], "name": m["name"], "mine": 1, "note": m.get("note", "")} for m in mine(S)] + [{"id": k, "name": n, "mine": 0} for k, (n, _) in READY.items()]}


def find(S, v):
    """The recording that is copied, and a mark that changes with it."""
    v = str(v or "")
    if v in READY:
        return HERE / "voices" / READY[v][1], v + "1"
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


def remove(S, v):
    p, _ = find(S, v)
    if v in READY:
        raise S.Oops("The ready-made voices stay.")
    shutil.rmtree(p.parent, ignore_errors=True)
    return state(S)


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

    def say(self, text, ref, seed, tick):
        """One line. It runs beside this, so Stop works in the middle of a line and the bar keeps moving."""
        box, t0 = {}, time.time()

        def ask():
            try:
                q = urllib.request.Request(f"http://127.0.0.1:{self.port}/tts", json.dumps({"input": text, "speaker_ref_b64": ref, "seed": seed, "response_format": "wav"}).encode(), {"Authorization": "Bearer " + self.key, "Content-Type": "application/json"})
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


GOOD, TRIES = .74, 3


def speak(S, b, job, halt=lambda: None):
    """Lines of text in, one sound file per line out, with the time of every word. What was made is listened to, and a line that came out wrong is read again."""
    src, mark = find(S, b.get("voice"))
    speed = max(.7, min(1.4, float(b.get("speed") or 1)))
    lines = [re.sub(r"\s+", " ", str(t).replace("*", "")).strip()[:1500] for t in (b.get("lines") or [])[:80]]
    if not lines or not all(lines):
        raise S.Oops("Every scene needs words to read out loud.")
    if not have(S):
        raise S.Oops(f"This voice has to be downloaded once first ({GB} GB, free). Open One Hit Creator from the home page, pick the voice, and press Get this voice.")
    key = lambda t: hashlib.sha1(f"v1|{mark}|{speed:.2f}|{t}".encode("utf8")).hexdigest()
    have_it = {a["tts"]: a for a in S.list_assets() if a.get("tts") and (S.MEDIA / a["id"] / a["file"]).is_file()}
    todo = list(dict.fromkeys(t for t in lines if key(t) not in have_it))
    if todo:
        while not LOCK.acquire(timeout=1):
            halt()
            job.update(note="Waiting for another voice to finish")
        try:
            make(S, todo, src, speed, key, have_it, job, halt)
        finally:
            LOCK.release()
    return [have_it[key(t)] for t in lines]


def make(S, todo, src, speed, key, have_it, job, halt):
    tmp = S.TMP / f"{uuid.uuid4().hex}.wav"
    try:
        S.ff(["-i", src, "-vn", "-ac", 1, "-ar", RATE, "-map_metadata", -1, "-fflags", "+bitexact", "-c:a", "pcm_s16le", tmp])
        ref = base64.b64encode(tmp.read_bytes()).decode()
    finally:
        tmp.unlink(missing_ok=True)
    total, best, left = sum(map(len, todo)), {}, list(todo)
    job.update(note="Waking up the voice", progress=.01)
    for turn in range(TRIES):
        took, done = {}, sum(len(t) for t in todo if t not in left)
        with Speaker(S, halt) as sp:
            for n, t in enumerate(left):
                part = []
                for i, q in enumerate(l := pieces(t)):
                    at = done + sum(map(len, l[:i]))
                    say = f"Recording the voice, line {todo.index(t) + 1} of {len(todo)}" if not turn else "Reading a line again, to get it right"
                    x = trim(sp.say(q, ref, 11 + turn * 101 + n, lambda f, at=at, q=q: job.update(note=say, progress=.02 + .9 * min(1, (at + f * len(q)) / total) if not turn else .93)))
                    part += ([np.zeros(int(RATE * .32), np.float32)] if part else []) + [x]
                done += len(t)
                took[t] = np.concatenate(part)
        for t in left:          # the voice program is closed by now, so there is memory to listen
            halt()
            job.update(note="Checking every word", progress=.94)
            x = took[t]
            dur = len(x) / RATE
            if dur < .2:
                continue
            w, same = times(t, listen(S, x, t, job), dur)
            if re.search(r"\d", t):         # "250" is heard as words or the other way round, so it can't match completely
                same += .12
            if not 5 < len(t) / dur < 30:
                same -= .4
            if t not in best or same > best[t][0]:
                best[t] = (same, x, w)
        left = [t for t in left if t not in best or best[t][0] < GOOD]
        if left:
            print("voice, not good yet:", [(round(best[t][0], 2) if t in best else 0, t[:60]) for t in left])
        else:
            break
    if lost := [t for t in todo if t not in best]:
        raise S.Oops("The voice couldn't read this line. Change a few words and try again: " + lost[0][:60])
    for t in todo:
        _, x, w = best[t]
        out = S.TMP / f"{uuid.uuid4().hex}.wav"
        try:
            write(out, x)
            if speed != 1:
                q = S.TMP / f"{uuid.uuid4().hex}.wav"
                S.ff(["-i", out, "-af", f"atempo={speed:.3f}", q])
                os.replace(q, out)
                w = [{"t": k["t"], "a": round(k["a"] / speed, 3), "b": round(k["b"] / speed, 3)} for k in w]
            a = S.ingest(out, re.sub(r'[\\/:*?"<>|]', "", " ".join(t.split()[:6])) + ".wav", {}, "voice")
        finally:
            out.unlink(missing_ok=True)
        a.update(tts=key(t), words=w)
        S.write_json(S.MEDIA / a["id"] / "meta.json", a)
        have_it[key(t)] = a
