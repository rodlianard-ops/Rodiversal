"""A story that its owner read out loud. Long recordings go in just as they are, with mistakes, with lines that were said twice and with talk in between.
One clean piece of voice for every line of the script comes out, with the second of every word. Everything happens on this computer."""
import re
import uuid

import numpy as np

RATE = 48000
STEP = 960          # 20 milliseconds


# ---------- which letter that was heard belongs to which letter of the script ----------
def align(A, B, whole=False):
    """A: the letters of the script, B: the letters that were heard. For every letter of the script, the number of its letter in B, or -1.
    The recording may begin and end anywhere in the script, lines that weren't read are left out, and so is what isn't in the script.
    whole: A has to be read up to its very end, and B too. Only their beginnings may be missing."""
    n, m = len(A), len(B)
    got = np.full(n, -1)
    if not n or not m:
        return got
    a, b = np.frombuffer(A.encode("ascii"), np.uint8), np.frombuffer(B.encode("ascii"), np.uint8)
    OPEN, HEARD, SCRIPT = 4.0, .01, .12           # a jump costs, a long one hardly more than a short one
    ramp = np.arange(n + 1, dtype=np.float32)
    best, skip = np.zeros(n + 1, np.float32), np.full(n + 1, -1e9, np.float32)
    rows, how, longer = np.zeros((m + 1, n + 1), np.float32), np.zeros((m + 1, n + 1), np.int8), np.zeros((m + 1, n + 1), bool)
    for j in range(1, m + 1):
        opened, on = best - OPEN, skip - HEARD
        longer[j] = on > opened
        skip = np.maximum(opened, on)
        if whole:
            skip = np.maximum(skip, 0)            # what was heard before the repeat begins costs nothing
        step = np.full(n + 1, -1e9, np.float32)
        step[1:] = best[:-1] + np.where(a == b[j - 1], 1.0, -1.2) + 1e-6 * j         # of two that are alike, the later one
        v = np.maximum(step, skip)
        rows[j] = v
        far = np.full(n + 1, -1e9, np.float32)
        far[1:] = np.maximum.accumulate(v + SCRIPT * ramp)[:-1] - SCRIPT * (ramp[1:] - 1) - OPEN
        best = np.maximum(v, far)
        how[j] = np.where(far > v, 2, np.where(skip > step, 1, 0))
    i, j, state = (n if whole else int(np.argmax(best))), m, -1
    while i > 0 and j > 0:
        state = int(how[j][i]) if state < 0 else state
        if state == 2:            # letters of the script that nobody said
            k = np.arange(i)
            i = int(np.argmax(rows[j][:i] + SCRIPT * k))
            state = -1 if how[j][i] == 2 else int(how[j][i])
        elif state == 1:          # something was said that isn't in the script
            state = 1 if longer[j][i] else -1
            j -= 1
        else:
            if a[i - 1] == b[j - 1]:
                got[i - 1] = j - 1
            i, j, state = i - 1, j - 1, -1
    return got


def said(got, i, k):
    """How much of the script from letter i to letter k was heard, from 0 to 1. Single letters that fit by chance don't count."""
    g = got[i:k]
    if not len(g):
        return 0.0
    ok = g >= 0
    pair = np.zeros(len(g), bool)
    near = ok[1:] & ok[:-1] & (g[1:] - g[:-1] <= 2)
    pair[1:] |= near
    pair[:-1] |= near
    return float(pair.mean())


def last_takes(A, B, got):
    """Who makes a mistake says the line again. Wherever something was heard that isn't used, it is compared with the words before it: when they are said there once more, the later ones count."""
    for _ in range(4):
        at = np.where(got >= 0)[0]
        if not len(at):
            return got
        spots = [(int(got[p]) + 1, int(got[q]), int(p) + 1) for p, q in zip(at, at[1:]) if got[q] - got[p] > 5] + [(int(got[at[-1]]) + 1, len(B), int(at[-1]) + 1)]
        new = False
        for lo, hi, end in spots:
            if hi - lo < 5:
                continue
            first = max(0, end - 2 * (hi - lo) - 30)
            g = align(A[first:end], B[lo:hi], True)
            k = np.where(g >= 0)[0]
            if len(k) < 5:
                continue
            a = first + int(k[0])
            if said(g, a - first, end - first) >= max(.62, said(got, a, end) - .2):
                got[a:end] = np.where(g[a - first:] >= 0, g[a - first:] + lo, -1)
                new = True
        if not new:
            break
    return got


# ---------- the sound ----------
def loud(x):
    m = len(x) // STEP
    return 20 * np.log10(np.sqrt((x[:m * STEP].reshape(m, STEP) ** 2).mean(1)) + 1e-6) if m else np.zeros(0) - 99


def clean(S, f):
    """The recording without rumble and hiss, and with whispers and shouts a little closer to each other. How much is taken away depends on how noisy the room was."""
    V = S.myvoice()
    x = V.sound(S, f)
    if len(x) < RATE:
        raise S.Oops("That recording is too short.")
    l = loud(x)
    voice, room = np.percentile(l, 92), np.percentile(l, 4)
    if voice < -60:
        raise S.Oops("That recording is almost silent. Hold the phone closer and try again.")
    clear = voice - room
    less = 6 if clear > 52 else 12 if clear > 38 else 20
    peak = np.abs(x).max()
    up = min(30, -3 - 20 * np.log10(peak + 1e-6))
    floor = min(-25, max(-75, room + up + 3))
    return V.sound(S, f, f"volume={up:.1f}dB,highpass=f=75,afftdn=nr={less}:nf={floor:.0f}:tn=1,acompressor=threshold=-24dB:ratio=2.2:attack=8:release=160:makeup=1"), {"clear": round(float(clear)), "less": less}


def edges(l, a, b, lo, hi):
    """Where a piece really begins and ends: at the silence around it. l: how loud every 20 ms are. a, b: where the listener heard it. lo, hi: where the neighbors are. In seconds."""
    n, at = len(l), lambda t: min(max(int(t * 50), 0), max(0, n - 1))
    s, e, first, last = at(a), at(b), at(lo), at(hi)
    e = max(s + 1, e)
    room = np.percentile(l, 4)
    still = max(room + 5, np.percentile(l[s:e + 1], 90) - 30)
    q = l < still

    def silence(i, d, stop, need):
        """The first loud step beside a silence that is long enough, seen from i in the direction d."""
        while q[i] and i != stop and 0 < i < n - 1:          # the listener put it into the silence, so go to the voice first
            i -= d
            if not first <= i <= last:
                return None
        k, run = i, 0
        while first <= k <= last and 0 <= k < n:
            run = run + 1 if q[k] else 0
            if run >= need:
                return k - d * run
            if k == stop:
                break
            k += d
        return k if not q[min(max(k, 0), n - 1)] and k in (0, n - 1) else None

    x, y = silence(min(s + 2, n - 1), -1, first, 5), silence(max(e - 2, 0), 1, last, 7)
    if x is None:         # it was read on without a breath, so at the softest moment in between
        w = range(max(first, s - 8), min(s + 4, n))
        x = min(w, key=lambda k: l[k]) if len(w) else s
    if y is None:
        w = range(max(0, e - 3), min(last, e + 8, n - 1) + 1)
        y = min(w, key=lambda k: l[k]) if len(w) else e
    x, y = min(x, y), max(x, y)
    return max(lo, x / 50 - .05), min(hi, len(l) / 50, (y + 1) / 50 + .12)


def soft(x):
    n = min(480, len(x) // 4)
    x = x.copy()
    x[:n] *= np.linspace(0, 1, n)
    x[len(x) - n:] *= np.linspace(1, 0, n)
    return x


def shorter(x, most=.95):
    """A stop inside a line stays, but not longer than a second."""
    l = loud(x)
    if not len(l):
        return x
    q, keep, n = l < max(np.percentile(l, 4) + 4, np.percentile(l, 90) - 32), np.ones(len(x), bool), 0
    for i, still in enumerate([*q, False]):
        if still:
            n += 1
            continue
        if n * .02 > most:
            m, c = i - n // 2, n - int(most * 50)
            keep[(m - c // 2) * STEP:(m - c // 2 + c) * STEP] = False
        n = 0
    return x[keep]


def level(x):
    """How loud a piece is where somebody speaks."""
    l = loud(x)
    return 10 * np.log10(np.mean(10 ** (l[l > l.max() - 25] / 10))) if len(l) else -99.0


# ---------- the whole way ----------
def take_in(S, files, units, job, halt=lambda: None):
    """files: recordings, in the order they were made. units: the lines of the story in the order they are told, as {key, say}. Gives back, for every line that was found:
    its sound, its words with their seconds, how well it fits, and where it was. A line that is in two recordings is taken from the later one."""
    V, found, notes = S.myvoice(), {}, []
    A, start = "", []
    for u in units:
        start.append(len(A))
        A += V.letters(u["say"])
    start.append(len(A))
    for n, f in enumerate(files):
        halt()
        job.update(note="Cleaning your voice" + (f", {n + 1} of {len(files)}" if len(files) > 1 else ""), progress=.04 + .5 * n / len(files))
        x, how = clean(S, f)
        job.update(note="Listening for every line" + (f", {n + 1} of {len(files)}" if len(files) > 1 else ""), progress=.04 + .5 * (n + .3) / len(files))
        heard = V.listen(S, x, " ".join(u["say"] for u in units), job)
        halt()
        B, when = "", []
        for w in heard:
            s = V.letters(w["t"])
            for i, c in enumerate(s):
                B += c
                when.append((w["a"] + (w["b"] - w["a"]) * i / len(s), w["a"] + (w["b"] - w["a"]) * (i + 1) / len(s)))
            got, l = last_takes(A, B, align(A, B)), loud(x)
        used = np.zeros(len(B), int) - 1
        for k in range(len(units)):
            g = got[start[k]:start[k + 1]]
            used[g[g >= 0]] = k
        notes.append({"file": n, "secs": round(len(x) / RATE, 1), "words": len(heard), **how})
        for k, u in enumerate(units):
            fit = said(got, start[k], start[k + 1])
            if fit < .45 or (u["key"] in found and fit < max(.6, found[u["key"]]["fit"] - .25)):
                continue
            g = np.sort(got[start[k]:start[k + 1]])
            g = g[g >= 0]
            runs = [[int(g[0]), int(g[0])]]
            for p in g[1:]:
                p = int(p)
                gap = p - runs[-1][1] - 1
                if gap >= 9 or gap >= 4 and when[p][0] - when[runs[-1][1]][1] > 1.6:       # a line that was begun again, or talk in between
                    runs.append([p, p])
                runs[-1][1] = p
            runs = [r for r in runs if r[1] - r[0] >= 2] or runs[:1]
            piece, spans = [], []
            for c, (p, q) in enumerate(runs):
                a, b = when[p][0], when[q][1]
                before = [when[z][1] for z in range(p - 1, max(-1, p - 40), -1) if used[z] >= 0][:1]
                after = [when[z][0] for z in range(q + 1, min(len(B), q + 40)) if used[z] >= 0][:1]
                lo, hi = max(0, a - 1.2, before[0] - .1 if before else 0), min(len(x) / RATE, b + 1.6, after[0] + .1 if after else 1e9)
                a, b = edges(l, a, b, lo, hi)
                spans.append((round(a, 2), round(b, 2)))
                piece.append(soft(x[int(a * RATE):int(b * RATE)]))
            stop = np.zeros(int(.12 * RATE), np.float32)
            y = np.concatenate([z for i, z in enumerate(piece) for z in ((stop, z) if i else (z,))])
            found[u["key"]] = {"sound": shorter(y), "fit": round(fit, 2), "file": n, "at": spans}
    if not found:
        raise S.Oops("I couldn't find the words of this story in that recording. Is it the right file?")
    # whispers stay softer and shouts stay louder, but both can be heard on a phone
    all_ = {k: level(q["sound"]) for k, q in found.items()}
    middle = float(np.median(list(all_.values())))
    for n, (k, q) in enumerate(found.items()):
        halt()
        job.update(note="Finding every word", progress=.55 + .4 * n / len(found))
        gain = -18 - middle + min(7, max(-6, .6 * (middle - all_[k])))
        y = q["sound"] * 10 ** (gain / 20)
        top = np.abs(y).max()
        y = np.where(np.abs(y) > .6, np.sign(y) * (.6 + .36 * np.tanh((np.abs(y) - .6) / .36)), y).astype(np.float32) if top > .96 else y
        t = next(u["say"] for u in units if u["key"] == k)
        heard = V.listen(S, y, t, job)
        words, close = V.times(t, heard, len(y) / RATE)
        y, words = V.stops(y, words)
        q.update(sound=y, words=words, close=round(float(close), 2), heard=" ".join(w["t"] for w in heard), loud=round(float(all_[k] - middle), 1))
    return found, notes


def keep(S, y, words, say):
    """A finished line goes to the person's files, with the time of every word."""
    f = S.TMP / f"{uuid.uuid4().hex}.wav"
    try:
        S.myvoice().write(f, y)
        a = S.ingest(f, re.sub(r'[\\/:*?"<>|]', "", " ".join(say.split()[:6])) + ".wav", {}, "voice")
    finally:
        f.unlink(missing_ok=True)
    a.update(words=words, read=1)
    S.write_json(S.MEDIA / a["id"] / "meta.json", a)
    return a
