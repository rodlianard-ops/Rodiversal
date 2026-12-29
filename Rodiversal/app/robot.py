"""Lets Claude use the editor from a chat. The editor page does the work, in a browser with no window, so a video made this way is the same as one made by hand.
Also connects Rodiversal to the Claude app and to Claude Code."""
import json, os, shutil, subprocess, sys, threading, time, uuid, zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
COND, WAIT, BUSY, SEEN = threading.Condition(), [], {}, [0.0]
PROC, USED, NOTE, KEY = [None], [0.0], [None], [""]
DOES = ("state", "edit", "look", "make", "new", "words", "save", "undo", "scene", "films", "story", "parts", "wide", "pop")


def browser():
    for r in ("ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"):
        for f in ("Microsoft/Edge/Application/msedge.exe", "Google/Chrome/Application/chrome.exe"):
            p = Path(os.environ.get(r, "C:/none")) / f
            if p.is_file():
                return str(p)
    return shutil.which("google-chrome") or shutil.which("chromium")


def alive():
    return PROC[0] is not None and PROC[0].poll() is None and time.time() - SEEN[0] < 45


def close():
    p, PROC[0] = PROC[0], None
    if p and p.poll() is None:
        if os.name == "nt":
            subprocess.run(["taskkill", "/T", "/F", "/PID", str(p.pid)], capture_output=True, creationflags=0x08000000)
        else:
            p.kill()
        if NOTE[0]:
            NOTE[0].unlink(missing_ok=True)


def leftover(d):
    """When the app is closed in the middle of something, its hidden browser stays open, and the next one would get stuck behind it.
    Only a process that really uses our own folder is closed, never the browser of the person."""
    f = NOTE[0] = d / "open.txt"
    try:
        pid = int(f.read_text("utf8"))
        if os.name == "nt":
            r = subprocess.run(["powershell", "-NoProfile", "-Command", f"(Get-CimInstance Win32_Process -Filter 'ProcessId={pid}').CommandLine"], capture_output=True, text=True, errors="replace", stdin=subprocess.DEVNULL, timeout=30, creationflags=0x08000000)
            if f"--user-data-dir={d}" in r.stdout:
                subprocess.run(["taskkill", "/T", "/F", "/PID", str(pid)], capture_output=True, creationflags=0x08000000)
                time.sleep(1)
    except (OSError, ValueError, subprocess.SubprocessError):
        pass
    f.unlink(missing_ok=True)


def begin(S):
    if alive():
        return
    close()
    b = browser()
    if not b:
        raise S.Oops("Rodiversal needs Microsoft Edge or Google Chrome to edit from a chat.")
    d = Path(os.environ.get("RODIVERSAL_ROBOT") or Path(os.environ.get("LOCALAPPDATA", S.DATA)) / "ReelStudio" / "robot")
    d.mkdir(parents=True, exist_ok=True)
    leftover(d)
    KEY[0] = uuid.uuid4().hex[:12]
    SEEN[0] = time.time()
    PROC[0] = subprocess.Popen([b, "--headless=new", f"--user-data-dir={d}", "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-sync", "--mute-audio", "--window-size=1500,1000", "--autoplay-policy=no-user-gesture-required",
                                "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", f"http://127.0.0.1:{S.PORT}/video/?robot={KEY[0]}"], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, **S.NOWIN)
    NOTE[0].write_text(str(PROC[0].pid), "utf8")
    threading.Thread(target=idle, args=(PROC[0],), daemon=True).start()


def idle(p):
    """Close the hidden page after ten quiet minutes, or when the app stops."""
    while p.poll() is None and PROC[0] is p:
        time.sleep(5)
        if not WAIT and not BUSY and time.time() - USED[0] > 600:
            close()


class Gone(Exception):
    pass


def do(S, b, job):
    """One thing for the editor page to do. Waits for its answer. Saving changes nothing in a project, so it is tried once more when the page stops."""
    for turn in range(2):
        try:
            return ask(S, b, job)
        except Gone:
            close()
            if turn or b.get("do") not in ("save", "look"):
                raise S.Oops("The editor page stopped. Try that again.")
            print("the hidden page stopped, once more:", b.get("do"), b.get("project"))


def ask(S, b, job):
    if b.get("do") not in DOES:
        raise S.Oops("Rodiversal doesn't know that job.")
    x = {"id": uuid.uuid4().hex, "cmd": b, "job": job, "over": threading.Event(), "out": None, "bad": None}
    USED[0] = time.time()
    job.update(note="Opening the editor", progress=.02)
    begin(S)
    with COND:
        WAIT.append(x)
        BUSY[x["id"]] = x
        COND.notify_all()
    try:
        while not x["over"].wait(2):
            if not alive():
                raise Gone()
    finally:
        with COND:
            BUSY.pop(x["id"], None)
            if x in WAIT:
                WAIT.remove(x)
        USED[0] = time.time()
    if x["bad"]:
        raise S.Oops(x["bad"])
    return x["out"]


def nxt(key):
    """The page asks for its next job. It waits here for a while, so it doesn't have to keep asking.
    Only the page that was opened last gets work: an older one would take it along when it closes."""
    if key != KEY[0]:
        return {"over": 1}
    SEEN[0] = time.time()
    with COND:
        if not WAIT:
            COND.wait(15)
        if key != KEY[0]:
            return {"over": 1}
        SEEN[0] = time.time()
        return {"id": WAIT[0]["id"], "cmd": WAIT.pop(0)["cmd"]} if WAIT else {}


def tell(b):
    SEEN[0] = time.time()
    x = BUSY.get(b.get("id"))
    if not x:
        return {"ok": 0}
    if "note" in b:
        x["job"].update(note=str(b["note"])[:200], progress=min(.99, max(0.0, float(b.get("p") or 0))))
    elif "bad" in b:
        x["bad"] = str(b["bad"])[:600] or "Something went wrong."
        x["over"].set()
    else:
        x["out"] = b.get("out")
        x["over"].set()
    return {"ok": 1}


# ---------- connecting to Claude ----------
def python():
    e = Path(sys.executable)
    p = e.with_name("python.exe") if e.name.lower() == "pythonw.exe" else e
    return str(p if p.is_file() else e)


def skill_dir(gpt=0):
    if gpt:
        return Path(os.environ.get("RODIVERSAL_AGENT_SKILLS") or Path.home() / ".agents" / "skills") / "rodiversal"
    return Path(os.environ.get("RODIVERSAL_SKILLS") or Path.home() / ".claude" / "skills") / "rodiversal"


def links(S):
    return {"code": bool(S.find_claude()), "skill": (skill_dir() / "SKILL.md").is_file(), "gpt": bool(S.gpt().find()), "gpt_on": (skill_dir(1) / "SKILL.md").is_file()}


def connect(S, b):
    what = b.get("to")
    if what == "app":
        f = S.downloads() / "Rodiversal.mcpb"
        man = {"manifest_version": "0.3", "name": "rodiversal", "display_name": "Rodiversal", "version": S.VERSION.split(".")[-1] + ".0.0", "description": "Create and edit videos in Rodiversal by talking to Claude.",
               "author": {"name": "Rodiversal"}, "server": {"type": "python", "entry_point": "start.py", "mcp_config": {"command": python(), "args": ["-X", "utf8", "${__dirname}/start.py"], "env": {"RODIVERSAL_APP": str(HERE)}}},
               "compatibility": {"platforms": ["win32"]}}
        with zipfile.ZipFile(f, "w", zipfile.ZIP_DEFLATED) as z:
            z.writestr("manifest.json", json.dumps(man, indent=1))
            z.writestr("start.py", 'import os, runpy, sys\nd = os.environ["RODIVERSAL_APP"]\nsys.path.insert(0, d)\nrunpy.run_path(os.path.join(d, "connector.py"), run_name="__main__")\n')
        if os.name == "nt" and not os.environ.get("RODIVERSAL_NO_BROWSER"):
            try:
                os.startfile(f)
            except OSError:
                return {"file": f.name, "open": 0}
        return {"file": f.name, "open": 1}
    if what == "code":
        exe = S.find_claude()
        if not exe:
            raise S.Oops("Claude Code isn't installed yet. Close Rodiversal and open it again to install it.")
        subprocess.run([exe, "mcp", "remove", "--scope", "user", "rodiversal"], capture_output=True, timeout=60, cwd=S.TMP, **S.NOWIN)
        r = subprocess.run([exe, "mcp", "add", "--scope", "user", "rodiversal", "--", python(), "-X", "utf8", str(HERE / "connector.py")], capture_output=True, text=True, encoding="utf8", errors="replace", timeout=60, cwd=S.TMP, **S.NOWIN)
        if r.returncode:
            raise S.Oops("Claude Code said no: " + (r.stderr or r.stdout).strip()[:250])
        skill_dir().mkdir(parents=True, exist_ok=True)
        shutil.copyfile(HERE / "skills" / "rodiversal" / "SKILL.md", skill_dir() / "SKILL.md")
        return links(S)
    if what in ("gpt", "gpt-off"):
        exe, d = S.gpt().find(), skill_dir(1)
        if exe:
            subprocess.run([exe, "mcp", "remove", "rodiversal"], capture_output=True, timeout=60, cwd=S.TMP, **S.NOWIN)
        if what == "gpt-off":
            shutil.rmtree(d, ignore_errors=True)
            return links(S)
        if not exe:
            raise S.Oops("ChatGPT isn't set up yet. Click Get the ChatGPT tool first.")
        r = subprocess.run([exe, "mcp", "add", "rodiversal", "--", python(), "-X", "utf8", str(HERE / "connector.py")], capture_output=True, text=True, encoding="utf8", errors="replace", timeout=60, cwd=S.TMP, **S.NOWIN)
        if r.returncode:
            raise S.Oops("ChatGPT said no: " + (r.stderr or r.stdout).strip()[:250])
        d.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(HERE / "skills" / "rodiversal" / "SKILL.md", d / "SKILL.md")
        return links(S)
    if what == "off":
        exe = S.find_claude()
        if exe:
            subprocess.run([exe, "mcp", "remove", "--scope", "user", "rodiversal"], capture_output=True, timeout=60, cwd=S.TMP, **S.NOWIN)
        (skill_dir() / "SKILL.md").unlink(missing_ok=True)
        try:
            skill_dir().rmdir()
        except OSError:
            pass
        return links(S)
    return links(S)
