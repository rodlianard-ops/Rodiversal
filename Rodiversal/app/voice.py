"""The computer voice. Runs as its own small program: a job comes in as JSON, one sound file per line of the script goes out.
Voice: Kokoro 82M (Apache 2.0). Pronunciation: eSpeak NG (GPL 3), downloaded separately on first use and only used from this program."""
import ctypes, json, re, sys, wave
from pathlib import Path

import numpy as np

SR, HOP = 24000, 600
PUNCT = {",": ",", ";": ";", ":": ":", ".": ".", "!": "!", "?": "?", "\u2014": "\u2014", "\u2026": "\u2026"}


class Speaker:
    def __init__(self, folder):
        import onnxruntime as ort
        self.dir = Path(folder)
        self.vocab = json.loads((self.dir / "tokenizer.json").read_text("utf8"))["model"]["vocab"]
        o = ort.SessionOptions()
        o.log_severity_level = 3
        self.net = ort.InferenceSession(str(self.dir / "voice.onnx"), o, providers=["CPUExecutionProvider"])
        e = self.dir / "espeak"
        self.lib = ctypes.CDLL(str(e / "espeak-ng.dll"))
        self.lib.espeak_TextToPhonemes.restype = ctypes.c_char_p
        self.lib.espeak_TextToPhonemes.argtypes = [ctypes.POINTER(ctypes.c_char_p), ctypes.c_int, ctypes.c_int]
        if self.lib.espeak_Initialize(2, 0, str(e).encode("mbcs" if sys.platform == "win32" else "utf8"), 0) < 0:
            raise RuntimeError("The pronunciation files could not be opened.")
        self.lang, self.voices = None, {}

    def ipa(self, text, gb):
        lang = b"en" if gb else b"en-us"
        if lang != self.lang:
            if self.lib.espeak_SetVoiceByName(lang):
                raise RuntimeError("The pronunciation files are incomplete.")
            self.lang = lang
        p, out = ctypes.c_char_p(text.encode("utf8")), []
        while p.value:  # one clause each time; the pointer moves along by itself
            r = self.lib.espeak_TextToPhonemes(ctypes.byref(p), 1, 0x02 | 0x80 | (ord("^") << 8))
            out.append((r or b"").decode("utf8"))
        s = re.sub(r"\([a-z-]+\)", "", " ".join(out)).replace("_", "").replace("-", "")
        return " ".join(sounds(s, gb).split())

    def style(self, name, n):
        if name not in self.voices:
            self.voices[name] = np.fromfile(self.dir / "voices" / (name + ".bin"), "<f4").reshape(-1, 256)
        v = self.voices[name]
        return v[min(n, len(v) - 1)][None]

    def say(self, text, voice, speed=1.0):
        """Gives the sound and the words as {t, a, b} in seconds."""
        gb = voice.startswith("b")
        show = text.split()
        parts = pieces(show)
        out, words, at = [], [], 0.0
        for group in groups(parts):
            toks, marks = [], []      # marks: which token range belongs to which shown word
            for ws, p in group:
                ph = self.ipa(" ".join(x for w in ws for x in [spoken(w)] if x), gb)
                if ph:
                    if toks and toks[-1] != " ":
                        toks.append(" ")
                    a = len(toks)
                    toks += list(ph)
                    marks += share(ws, ph, a, lambda w: self.ipa(spoken(w), gb))
                else:
                    marks += [(w, len(toks), len(toks)) for w in ws]
                if p:
                    toks.append(p)
            ids, keep = [], []
            for i, t in enumerate(toks):
                if t in self.vocab:
                    ids.append(self.vocab[t])
                    keep.append(i)
            if not ids:
                continue
            wav, dur = self.net.run(None, {"input_ids": np.array([[0, *ids, 0]], np.int64), "style": self.style(voice, len(ids)).astype(np.float32), "speed": np.array([speed], np.float32)})
            wav, dur = wav[0], dur[0]
            t = np.concatenate([[0], np.cumsum(dur)]) * (len(wav) / max(1e-6, float(dur.sum()))) / SR
            pos = np.searchsorted(keep, range(len(toks) + 1))  # token place -> place in ids
            for w, a, b in marks:
                i, j = pos[a], max(pos[a], pos[b])
                words.append({"t": w, "a": at + float(t[min(i + 1, len(t) - 1)]), "b": at + float(t[min(j + 1, len(t) - 1)])})
            out.append(wav)
            at += len(wav) / SR
        if not out:
            raise RuntimeError("There was nothing to say.")
        return trim(np.concatenate(out), words)


def trim(x, words):
    """Leave a little breath at both ends."""
    loud = np.flatnonzero(np.abs(x) > .012)
    a, b = (max(0, loud[0] - int(.05 * SR)), min(len(x), loud[-1] + int(.12 * SR))) if len(loud) else (0, len(x))
    x, s, d = x[a:b].copy(), a / SR, (b - a) / SR
    k = min(len(x) // 4, int(.01 * SR))
    x[:k] *= np.linspace(0, 1, k)
    x[-k:] *= np.linspace(1, 0, k)
    last = 0.0
    for w in words:
        w["a"] = round(min(d - .02, max(last, w["a"] - s)), 3)
        w["b"] = round(min(d, max(w["a"] + .04, w["b"] - s)), 3)
        last = w["a"]
    return x, words


def pieces(show):
    """[(words up to a pause, the pause mark)]"""
    out, cur = [], []
    for w in show:
        cur.append(w)
        m = re.search(r"([,;:.!?\u2026\u2014])[\"')\]\u201d\u2019*]*$", w)
        if m or w in ("-", "\u2013"):
            out.append((cur, PUNCT[m.group(1)] if m else "\u2014"))
            cur = []
    if cur:
        out.append((cur, "."))
    return out


def groups(parts, most=330):
    """Sentences together, as long as they fit in one go."""
    out, cur, n = [], [], 0
    for ws, p in parts:
        k = sum(len(w) + 1 for w in ws)
        if cur and n + k > most:
            out.append(cur)
            cur, n = [], 0
        cur.append((ws, p))
        n += k
    return out + ([cur] if cur else [])


def share(ws, ph, a, alone):
    """Which part of the sounds belongs to which word. Sounds are split by spaces; small words can be joined, numbers can be several."""
    sp = [m.span() for m in re.finditer(r"\S+", ph)]
    if len(sp) == len(ws):
        return [(w, a + s, a + e) for w, (s, e) in zip(ws, sp)]
    n = [max(1, len(alone(w))) for w in ws]
    ends, c, total = [], 0, sum(n)
    for k in n:
        c += k
        ends.append(round(c / total * len(ph)))
    out, s = [], 0
    for w, e in zip(ws, ends):
        near = [b for _, b in sp if abs(b - e) <= 2 and b > s]
        e = max(s, min(near, key=lambda b: abs(b - e)) if near else e)
        out.append((w, a + s, a + e))
        s = e
    return out


ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def number(n):
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    if n < 1000:
        return ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + number(n % 100))
    for v, s in ((10 ** 12, "trillion"), (10 ** 9, "billion"), (10 ** 6, "million"), (1000, "thousand")):
        if n >= v:
            return number(n // v) + " " + s + ("" if n % v == 0 else " " + number(n % v))


MONEY = {"$": ("dollar", "dollars"), "\u20b1": ("peso", "pesos"), "\u20ac": ("euro", "euros"), "\u00a3": ("pound", "pounds")}


def spoken(w):
    """One written word the way a person says it."""
    w = w.replace("\u2019", "'").strip("\"'()[]*\u201c\u201d.,;:!?\u2026\u2014")
    if not w or w in ("-", "\u2013", "/"):
        return ""
    w = {"&": "and", "+": "plus", "=": "equals", "vs": "versus", "24/7": "twenty four seven", "w/": "with", "DIY": "D I Y"}.get(w, w)
    m = re.fullmatch(r"([$\u20b1\u20ac\u00a3])([\d,]+)(\.\d+)?([kKmMbB]?)(\+?)", w)
    if m:
        n, big = int(m[2].replace(",", "") or 0), {"k": " thousand", "m": " million", "b": " billion"}.get(m[4].lower(), "")
        c = m[3] or ""
        if big or not c:
            t = number(n) + (" point " + " ".join(ONES[int(x)] for x in c[1:]) if c else "") + big
            return t + " " + MONEY[m[1]][0 if t == "one" else 1] + (" plus" if m[5] else "")
        cents = int((c[1:] + "0")[:2])
        return number(n) + " " + MONEY[m[1]][0 if n == 1 else 1] + (" and " + number(cents) + (" cent" if cents == 1 else " cents") if cents else "")
    m = re.fullmatch(r"(\d+)\s*[-\u2013]\s*(\d+)(%?)", w)
    if m and len(m[1]) < 4 and len(m[2]) < 5:
        return number(int(m[1])) + " to " + number(int(m[2])) + (" percent" if m[3] else "")
    w = re.sub(r"(\d)%", r"\1 percent", w)
    w = re.sub(r"(\d),(?=\d{3})", r"\1", w)
    w = re.sub(r"(\d)\+$", r"\1 plus", w)
    w = re.sub(r"(\d)[xX]$", r"\1 times", w)
    return re.sub(r"[/_~|<>#^`]", " ", w)


def sounds(s, gb):
    """From eSpeak's way of writing sounds to the one this voice learned."""
    for a, b in (("\u0294\u02ccn\u0329", "t\u1d4an"), ("\u0294n\u0329", "t\u1d4an"), ("\u0294n", "t\u1d4an"), ("a^\u026a", "I"), ("a^\u028a", "W"), ("d^\u0292", "\u02a4"), ("e^\u026a", "A"), ("t^\u0283", "\u02a7"),
                 ("\u0254^\u026a", "Y"), ("\u0259^l", "\u1d4al"), *((("e^\u0259", "\u025b\u02d0"), ("i\u0259", "\u026a\u0259"), ("\u0259^\u028a", "Q")) if gb else (("o^\u028a", "O"), ("\u025c\u02d0\u0279", "\u025c\u0279"), ("\u025c\u02d0", "\u025c\u0279"), ("\u026a\u0259", "i\u0259"))),
                 ("e", "A"), ("\u02b2", ""), ("\u025a", "\u0259\u0279"), ("r", "\u0279"), ("x", "k"), ("\u00e7", "k"), ("\u0250", "\u0259"), ("\u026c", "l"), ("\u0303", ""), ("\u0329", ""), ("^", "")):
        s = s.replace(a, b)
    if not gb:
        s = s.replace("\u02d0", "")
    return s.replace("o", "\u0254").replace("\u027e", "T").replace("\u0294", "t")


def main():
    b = json.loads(sys.stdin.buffer.read().decode("utf8"))
    sp = Speaker(b["dir"])
    for i, l in enumerate(b["lines"]):
        x, words = sp.say(l["text"], b["voice"], float(b.get("speed", 1)))
        x = np.clip(x / max(.05, float(np.abs(x).max())) * .8, -1, 1)
        with wave.open(l["out"], "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((x * 32767).astype("<i2").tobytes())
        sys.stdout.buffer.write(("@@" + json.dumps({"i": i, "dur": len(x) / SR, "words": words}, ensure_ascii=False) + "\n").encode("utf8"))
        sys.stdout.buffer.flush()


if __name__ == "__main__":
    main()
