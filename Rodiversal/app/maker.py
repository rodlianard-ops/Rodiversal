"""Topic to video, the computer voice, and the settings page. S is the running server module."""
import hashlib, json, os, re, shutil, subprocess, sys, urllib.request, uuid, zipfile
from pathlib import Path

# ---------- settings ----------
LOCK_KEYS = {"claude": ("pc", "own", "off"), "voice": None}


def conf(S):
    try:
        x = json.loads((S.DATA / "settings.json").read_text("utf8"))
        return x if isinstance(x, dict) else {}
    except (OSError, ValueError):
        return {}


def put(S, **kv):
    with S.LOCK:
        c = conf(S)
        c.update(kv)
        S.write_json(S.DATA / "settings.json", c)
    return c


# ---------- each person's own Claude account ----------
def own_dir():
    """Kept in this Windows user's private app folder, never inside the Rodiversal folder, so it can't end up in a shared copy."""
    d = os.environ.get("RODIVERSAL_ACCOUNT") or Path(os.environ.get("LOCALAPPDATA") or Path.home() / ".local/share") / "Rodiversal" / "claude account"
    return Path(d)


def claude_env(S):
    e = dict(os.environ)
    if conf(S).get("claude") == "own":
        own_dir().mkdir(parents=True, exist_ok=True)
        e["CLAUDE_CONFIG_DIR"] = str(own_dir())
    return e


def account(S):
    mode = conf(S).get("claude", "pc")
    exe = S.find_claude()
    out = {"installed": bool(exe), "mode": mode, "signed_in": False, "email": "", "plan": ""}
    if not exe or mode == "off":
        return out
    try:
        r = subprocess.run([exe, "auth", "status"], capture_output=True, text=True, encoding="utf8", errors="replace", timeout=40, cwd=S.TMP, env=claude_env(S), **S.NOWIN)
        o = json.loads(r.stdout[r.stdout.find("{"):])
        out.update(signed_in=bool(o.get("loggedIn")), email=str(o.get("email") or "")[:120], plan=str(o.get("subscriptionType") or "")[:30])
    except Exception:
        pass
    return out


def set_account(S, b):
    do = b.get("do")
    if do == "off":        # only this app stops using Claude; the computer's own sign-in is left alone
        if conf(S).get("claude") == "own" and S.find_claude():
            subprocess.run([S.find_claude(), "auth", "logout"], capture_output=True, timeout=60, cwd=S.TMP, env=claude_env(S), **S.NOWIN)
        put(S, claude="off")
    elif do == "pc":
        put(S, claude="pc")
    elif do == "own":
        put(S, claude="own")
        sign_in(S)
    elif do == "sign-in":
        if conf(S).get("claude") == "off":
            put(S, claude="pc")
        sign_in(S)
    return account(S) if do in ("off", "pc") else {"ok": 1}


def sign_in(S):
    exe = S.find_claude()
    if not exe:
        raise S.Oops("Claude Code isn't installed yet. Close Rodiversal and open it again to install it.")
    subprocess.Popen([exe, "auth", "login"], cwd=S.TMP, env=claude_env(S), **({"creationflags": 0x10} if os.name == "nt" else {}))


# ---------- the voice files ----------
HF = "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped/resolve/dd4401a9add81ac692d20e240d22ec9dda82cc29/"
ES = "https://files.pythonhosted.org/packages/9d/ed/a3d872fbad4f3a3f3db0e8c31768ab14e77cd77306de16b8b20b1e1df7ea/espeakng_loader-0.2.4-py3-none-win_amd64.whl"
FILES = [
    ("voice.onnx", HF + "onnx/model_quantized.onnx", 92361055, "c0c02b3299fd97c34ea92a98e6d41eaa1a739c8f77bf685aac34bd7b34c1132c"),
    ("tokenizer.json", HF + "tokenizer.json", 3497, "77a02c8e164413299b4b4c403b14f8e0e1c1b727db4d46a09d6327b861060a34"),
    *((f"voices/{n}.bin", HF + f"voices/{n}.bin", 522240, h) for n, h in (
        ("af_heart", "d583ccff3cdca2f7fae535cb998ac07e9fcb90f09737b9a41fa2734ec44a8f0b"), ("af_bella", "f69d836209b78eb8c66e75e3cda491e26ea838a3674257e9d4e5703cbaf55c8b"),
        ("af_nicole", "cd2191ab31b914ed7b318416b0e4440fdf392ddad9106a060819aa600a64f59a"), ("am_michael", "1d1f21dd8da39c30705cd4c75d039d265e9bc4a2a93ed09bc9e1b1225eb95ba1"),
        ("am_fenrir", "c27989f741f7ee34d273a39d8a595cc0837d35f5ced9a29b7cc162614616df43"), ("am_puck", "fcf73c989033e9233e0b98713eca600c8c74dcc1614b37009d5450ff4a2274a0"),
        ("bf_emma", "669fe0647f9dd04fcab92f1439a40eeb4c8b4ab1f82e4996fe3d918ce4a63b73"), ("bm_george", "c4b235a4c1f2cd3b939fed08b899ce9385638b763f7b73a59616c4fc9bd6c9bc"))),
    ("espeak.zip", ES, 9437292, "41f1e08ac9deda2efd1ea9de0b81dab9f5ae3c4b24284f76533d0a7b1dd7abd7"),
]
VOICES = [n[7:-4] for n, *_ in FILES if n.startswith("voices/")]


def vdir(S):
    return S.DATA / "speech models" / "voice"


def have_voice(S):
    d = vdir(S)
    return (d / "espeak" / "espeak-ng.dll").is_file() and all((d / n).is_file() and (d / n).stat().st_size == s for n, _, s, _ in FILES if n != "espeak.zip")


def get_voice(S, job, hi=.5):
    """Downloads the voice once, checks every file, and starts over cleanly if something is off."""
    if have_voice(S):
        return
    if os.name != "nt":
        raise S.Oops("The computer voice only works on Windows for now. You can record your own voice instead.")
    d = vdir(S)
    (d / "voices").mkdir(parents=True, exist_ok=True)
    total, done = sum(f[2] for f in FILES), 0
    for n, url, size, sha in FILES:
        p = d / n
        if n != "espeak.zip" and p.is_file() and p.stat().st_size == size or n == "espeak.zip" and (d / "espeak" / "espeak-ng.dll").is_file():
            done += size
            continue
        t, h = p.with_name(p.name + ".part"), hashlib.sha256()
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60) as u, open(t, "wb") as o:
                while c := u.read(1 << 18):
                    o.write(c)
                    h.update(c)
                    done += len(c)
                    job.update(note="Getting the free voice (106 MB, first time only)", progress=hi * min(1, done / total))
        except OSError:
            t.unlink(missing_ok=True)
            raise S.Oops("The voice couldn't be downloaded. Check your internet and try again.")
        if h.hexdigest() != sha:
            t.unlink(missing_ok=True)
            raise S.Oops("The voice didn't download correctly. Try again.")
        os.replace(t, p)
        if n == "espeak.zip":
            tmp = d / f"espeak {uuid.uuid4().hex[:6]}"
            with zipfile.ZipFile(p) as z:
                for i in z.infolist():
                    if i.is_dir() or not i.filename.startswith(("espeakng_loader/espeak-ng.dll", "espeakng_loader/espeak-ng-data/")):
                        continue
                    q = (tmp / i.filename[len("espeakng_loader/"):]).resolve()
                    if not q.is_relative_to(tmp.resolve()):
                        raise S.Oops("The voice didn't download correctly. Try again.")
                    q.parent.mkdir(parents=True, exist_ok=True)
                    q.write_bytes(z.read(i))
            shutil.rmtree(d / "espeak", ignore_errors=True)
            os.replace(tmp, d / "espeak")
            p.unlink()


def drop_voice(S):
    with S.MLOCK:
        shutil.rmtree(vdir(S), ignore_errors=True)
    return {"ok": 1}


def speak(S, b, job):
    """Lines of text in, one sound file per line out, with the time of every word. Lines that were read before are reused."""
    if S.myvoice().is_mine(b.get("voice")):
        return S.myvoice().speak(S, b, job)
    voice = b.get("voice") if b.get("voice") in VOICES else "af_heart"
    speed = max(.7, min(1.4, float(b.get("speed") or 1)))
    lines = [re.sub(r"\s+", " ", str(t).replace("*", "")).strip()[:1500] for t in (b.get("lines") or [])[:120]]
    if not lines or not all(lines):
        raise S.Oops("Every scene needs words to read out loud.")
    key = lambda t: hashlib.sha1(f"1|{voice}|{speed:.2f}|{t}".encode("utf8")).hexdigest()
    have = {a["tts"]: a for a in S.list_assets() if a.get("tts") and (S.MEDIA / a["id"] / a["file"]).is_file()}
    todo = list(dict.fromkeys(t for t in lines if key(t) not in have))
    if todo:
        with S.MLOCK:
            get_voice(S, job)
            job.update(note="Reading the script out loud", progress=.5)
            out = [S.TMP / f"{uuid.uuid4().hex}.wav" for _ in todo]
            exe = Path(sys.executable)
            exe = exe.with_name("python.exe") if exe.name.lower() == "pythonw.exe" and exe.with_name("python.exe").is_file() else exe
            p = subprocess.Popen([str(exe), "-X", "utf8", "-I", str(S.APP / "voice.py")], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, cwd=S.TMP, **S.NOWIN)
            try:
                p.stdin.write(json.dumps({"dir": str(vdir(S)), "voice": voice, "speed": speed, "lines": [{"text": t, "out": str(f)} for t, f in zip(todo, out)]}).encode("utf8"))
                p.stdin.close()
                log = []
                for raw in p.stdout:
                    s = raw.decode("utf8", "replace")
                    if not s.startswith("@@"):
                        log.append(s)
                        continue
                    r = json.loads(s[2:])
                    t = todo[r["i"]]
                    a = S.ingest(out[r["i"]], " ".join(t.split()[:6]) + ".wav", {}, "voice")
                    a.update(tts=key(t), words=r["words"])
                    S.write_json(S.MEDIA / a["id"] / "meta.json", a)
                    have[key(t)] = a
                    job["progress"] = .5 + .5 * (r["i"] + 1) / len(todo)
                if p.wait():
                    print("".join(log)[-3000:])
                    raise S.Oops("The voice couldn't read that. Try again, or change the line it stopped at: " + todo[min(len(todo) - 1, sum(key(t) in have for t in todo))][:60])
            finally:
                if p.poll() is None:
                    p.kill()
                for f in out:
                    f.unlink(missing_ok=True)
    return [have[key(t)] for t in lines]


# ---------- what Claude is asked ----------
N, I, Z = {"type": "number"}, {"type": "integer"}, {"type": "string"}
GRAPHICS = """Graphics you can use, with how their text is written. Lines are separated by a line break.
- moving: one short sentence that builds up word by word, under 9 words, *stars* around the key word.
- icons: 2 to 4 lines, each an emoji, a space, and 1 to 3 words. For things, places, people, causes.
- steps: 2 to 5 lines, each a step in under 6 words. For how something works or what happens in order.
- list: first line a short title, then 2 to 5 short points. Every point gets a tick, so only use it for good things or things to do.
- count: a number on the first line (such as $15,000 or 48), a few words about it on the second.
- ring: a percentage on the first line (such as 80%), a few words about it on the second.
- bars: first line a title, then 2 to 5 lines like Name: 25. Only for real numbers to compare.
- versus: two lines, 1 to 3 words each, shown as "this OR that". Only for a choice the viewer makes.
- quote: the quote, then who said it.
- chat: text messages, one per line. Start a line with > for replies.
- search: what someone types in a search bar.
- big: up to three short lines, the middle one is huge.
- label: one or two words. stamp: one word. emoji: one emoji. place: a place, then a detail.
- storm: 3 to 5 short headlines, then one bigger line that lands on top. Fills the picture. Only headlines that are true in general, never made-up news.
- growth: a title, the number it starts at, the number it ends at. Only for real numbers.
- checkpop: a title, then 2 to 4 short points that get ticked. For things to do or look for.
- takeover: a full screen chat. The first line is a name or role such as Neighbor, then one message per line, > for replies. At most one per video.
- glass: one short line, and a second one if needed, on a glass card. For a calm key point.
- end: the business or page name, a short offer, then what to do. Only for the last scene."""

CAMERA = """
Camera effects, used the same way as a graphic. They change the whole picture and need a person in view, except digital, studio and phone. Use at most one every 8 seconds, only where it makes a point land, for 1.5 to 4 seconds. text is empty unless it says so.
- snap: the camera jumps onto the face, for a surprise or a key word. dolly: the background rushes in, for a shock. digital: zooms in steps like a phone, text is how far such as 3x.
- escape: the person sticks out of a shrinking frame. framebreak: the person steps through a frame. papercut: the person as a paper cutout, text is 2 to 4 strong words.
- studio: pulls back to show the video on a studio screen. phone: the video plays in a phone, when talking about posts or apps.
- magazine: a cover with the name behind the person, text is the name, a small line, then 2 or 3 headlines. orbit: 3 to 5 words circle the person, one per line, each with an emoji."""

SCRIPT = """You write and plan short narrated videos for social media. You get JSON with a brief, the person's own notes, and pictures of files they picked.
Write the script scene by scene. A voice reads "say" out loud, and the picture for that scene is made from the rest.
How to write: talk like a person explaining to a friend, short sentences, plain words, no greetings, no "in this video". The first scene must make people stop: a surprising fact, a problem, or a question. Explain how it works in the right order, one idea per scene. End with what to do next. Match the "words" total in the brief closely. Each scene is 8 to 25 words.
Write "say" for the ear: no emojis, no stars, no brackets, no stage directions. Numbers may be digits.
Truth: use what the brief and notes say, and well-known general facts. Never invent prices, statistics, reviews, names, phone numbers or promises. If a number would help but you don't have one, leave it out. If the notes hold contact details, you may use them in the end scene.
visual: the graphic for that scene, or "none". text: its text, in the same language as the script. Change the kind of graphic from scene to scene, and pick the one that explains that scene best. The graphic shows the point in a few words. It never repeats the whole sentence.
file: the number of a picked file that really shows what is said, or -1. Use each fitting file about once. With a file you may still add a small graphic (label, count, stamp, place, lower are best), or "none". start: second where a video file should start, 0 for photos.
Some files have a person talking, with numbered words under "talking". You can let that person speak for a scene: set file, set from and to to the first and last word, and put exactly those words in say. Pick full sentences. Use them where they explain it better than the narrator would. Otherwise set from and to to -1.
find: only when the brief says find_free_clips. 2 to 4 plain English words to search a stock video site for a clip that shows this scene, such as "roof shingles closeup" or "family house exterior". Name things a camera can film, never brands or people's names. Leave it empty when a picked file is used, when the graphic needs the whole picture, and for the end scene.
title: a short file name. hook: words on screen at the start, under 8 words, *stars* around the key word. caption: the text for the post, with 3 to 5 hashtags.
""" + GRAPHICS

EDIT = """You are a video editor. The person filmed themselves talking and wants one finished social video. You get JSON with what they told you, their notes, options, and the transcript, where every word has a number. You may also see pictures of extra files.
- cut: parts to remove, as first and last word number. Remove false starts, repeated sentences (keep the best try), rambling, talk to the camera person and dead ends. Keep whole sentences and never change the meaning. Leave an empty list if it is already tight.
- fix: misheard or misspelled words, as word number and right spelling. Keep the speaker's language, also when they mix languages.
- keywords: word numbers to color in the subtitles, about one in eight, only words that carry meaning.
- template: one id from the options that suits it. hook: title for the first seconds, under 8 words, *stars* around the key word, true to what is said. hooks: 3 other versions. caption: the text for the post, with 3 to 5 hashtags.
- graphics: 2 to 6 for a minute of video, each when that point is spoken. word: the word number where it appears. seconds: 2.5 to 5. They must not overlap, and none in the first 3 seconds. Only what the speaker says, never new facts. Leave out "end" unless the speaker or the notes give a business name.
- places: extra files to show full screen while the person keeps talking, only where they really fit. word and seconds the same way, 1.5 to 4 seconds. Not at the same time as a graphic.
- reply: two short, plain sentences on what you did.
Nothing you place may start inside a part you cut.
""" + GRAPHICS + CAMERA


# ---------- posts, written with Blotato's free content skills (skills/blotato, MIT) ----------
POST = """You write social media posts for a real small business. First you get writing guides, then JSON with a brief, the person's own notes, and what they told about the brand.
Follow the guides for the first line, the body, the call to action, the length for the platform, and the voice rules. Write in the language the person asks for or writes in.
Work like this, silently: pick a first-line pattern that fits, write three first lines and keep the strongest, write the post, grade it with the grading guide, fix what scores low, grade again.
Truth beats every guide. Use only facts from the brief, the notes and the brand details, and well-known general facts. Never invent numbers, results, customers, stories, quotes, prices, tests or promises, and never write as if the business said or did something you were not told. When there is no real number or story, pick a pattern that needs none.
platform: the platform. text: only the finished post, ready to paste, with no headings or notes about it. pattern: the name of the first-line pattern. score: your honest grade of the final text from 1 to 10, one decimal. why: one short plain sentence on what works, or on which real detail from the person would make it stronger."""

WEEK = POST + """
Now turn the material (brief "about", or the transcript when that is empty) into a batch: 5 different posts for the platform in the brief, then 2 short video scripts with the platform "Short video". Each one stands on its own idea and opens with a different pattern. A video script has the lines HOOK, BODY and CTA, and takes under 45 seconds to say. If the material is too thin for that many different ideas, make fewer. Do not use the counts in the guides."""

IDEAS = """You find post ideas for a real small business. First you get writing guides, then JSON with a brief, the person's notes, and what they told about the brand.
Give 5 different, specific ideas for the platform in the brief, the way the coaching guide describes: at least one clear opinion, and one common mistake customers make.
Truth beats every guide. Never invent numbers, customers, stories or results. When an idea needs a real detail you were not given, say in the idea which detail the person should add.
idea: one or two plain sentences, enough to write the post from. why: one short plain sentence on why people would react to it."""

GUIDES = {"post": ("post-writer", "viral-hooks", "post-grader"), "posts": ("repurpose", "viral-hooks", "post-writer", "post-grader"), "ideas": ("content-coach", "viral-hooks"), "script": ("viral-hooks",)}
ASKED = {"sell": "what they sell", "who": "their customer", "action": "what a reader should do", "view": "their strong opinion", "story": "something that really happened", "voice": "how they sound"}


def guides(S, b):
    """The writing guides for this job, and what the person told about the brand."""
    f = b.get("brief") if isinstance(b.get("brief"), dict) else {}
    out = []
    if b["task"] != "script" or f.get("hooks"):
        for n in GUIDES.get(b["task"], ()):
            t = (Path(__file__).with_name("skills") / "blotato" / f"{n}.md").read_text("utf8")
            out.append(f"WRITING GUIDE {n}\n" + re.sub(r"\A---.*?\n---\n", "", t, flags=re.S))
        out.append("End of the guides. Take only their writing advice" + (", and only for the first scene and the hook. The other scenes follow your main instructions" if b["task"] == "script" else "") +
                   ". Ignore what they say about tools, other skills, asking questions, saving, scheduling and output format: you answer once, through the structured output. The numbers, stories and businesses in their examples are made up. Never copy them, and never invent any.")
    x = next((x for x in S.copystyle().load(S, S.BRANDS) if x["id"] == b.get("brand")), None)
    if x:
        out.append(json.dumps({"brand": x["n"], "told by the person": {ASKED[k]: v for k, v in (x.get("about") or {}).items() if k in ASKED}}, ensure_ascii=False))
    return [{"type": "text", "text": t} for t in out]


def obj(props):
    return {"type": "object", "required": list(props), "additionalProperties": False, "properties": props}


def arr(x):
    return {"type": "array", "items": x}


ONE = obj({"platform": Z, "text": Z, "pattern": Z, "score": N, "why": Z})
JOBS = {
    "post": ("Writing your post", POST, obj({"posts": arr(ONE)})),
    "posts": ("Writing your week of posts", WEEK, obj({"posts": arr(ONE)})),
    "ideas": ("Finding ideas", IDEAS, obj({"ideas": arr(obj({"idea": Z, "why": Z}))})),
    "script": ("Writing the script", SCRIPT, obj({"title": Z, "hook": Z, "caption": Z, "scenes": arr(obj({"say": Z, "visual": Z, "text": Z, "file": I, "find": Z, "start": N, "from": I, "to": I}))})),
    "edit": ("Planning the edit", EDIT, obj({"reply": Z, "template": Z, "hook": Z, "hooks": arr(Z), "caption": Z, "cut": arr(obj({"from": I, "to": I})), "fix": arr(obj({"n": I, "text": Z})), "keywords": arr(I),
                                             "graphics": arr(obj({"kind": Z, "text": Z, "word": I, "seconds": N})), "places": arr(obj({"file": I, "word": I, "seconds": N}))})),
}


def look_at(S, a):
    """The picture Claude gets of a file: for videos a row of moments, when that isn't too wide."""
    d = S.MEDIA / a["id"]
    n = a.get("strip") or 0
    if n > 1 and (d / "strip.jpg").is_file() and n * 90 * a["w"] / max(1, a["h"]) < 7000:
        return (d / "strip.jpg").read_bytes(), f", {n} moments from start to end"
    return (d / "thumb.jpg").read_bytes(), ""
