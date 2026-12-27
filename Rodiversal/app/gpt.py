"""ChatGPT as the editing brain, for people who choose it in Settings. It goes through Codex, OpenAI's own program (Apache 2.0),
signed in with the person's own ChatGPT account. It gets the same instructions as Claude and has to answer in the same form."""
import base64, copy, json, os, re, shutil, subprocess, uuid
from pathlib import Path

VERSION = "0.180.0"
TOOLS = Path(os.environ.get("RODIVERSAL_CODEX_TOOLS") or Path(os.environ.get("LOCALAPPDATA", Path.home())) / "ReelStudio" / "chatgpt")
# everything that could reach files, programs or the internet stays off: ChatGPT can only look and answer
OFF = ("shell_tool", "unified_exec", "view_image", "apps", "plugins", "hooks", "multi_agent", "browser_use", "browser_use_external", "computer_use", "in_app_browser",
       "image_generation", "code_mode_host", "skill_search", "skill_mcp_dependency_install", "tool_suggest", "goals", "sleep_tool", "workspace_dependencies", "shell_snapshot")


def find():
    """The Codex of the ChatGPT app, one the person installed, or the one Rodiversal downloaded."""
    local, roam = Path(os.environ.get("LOCALAPPDATA", Path.home())), Path(os.environ.get("APPDATA", Path.home()))
    if x := os.environ.get("RODIVERSAL_CODEX"):
        return x if Path(x).is_file() else None
    l = [*TOOLS.glob("node_modules/@openai/codex-win32-*/vendor/*/**/codex.exe")]
    if w := shutil.which("codex.exe") or (None if os.name == "nt" else shutil.which("codex")):
        l.append(Path(w))
    l += sorted((local / "OpenAI" / "Codex" / "bin").glob("*/codex.exe"), key=lambda p: -p.stat().st_mtime)
    l += roam.glob("npm/node_modules/@openai/codex/node_modules/@openai/codex-win32-*/vendor/*/**/codex.exe")
    return next((str(p) for p in l if p.is_file()), None)


def own_dir():
    """Kept in this Windows user's private app folder, like the Claude one, so it can't end up in a shared copy."""
    d = os.environ.get("RODIVERSAL_ACCOUNT")
    return Path(d + " chatgpt") if d else Path(os.environ.get("LOCALAPPDATA") or Path.home() / ".local/share") / "Rodiversal" / "chatgpt account"


def env(S):
    e = {k: v for k, v in os.environ.items() if k not in ("OPENAI_API_KEY", "CODEX_API_KEY")}   # the ChatGPT plan is used, never a paid key by surprise
    if S.maker().conf(S).get("chatgpt") == "own":
        own_dir().mkdir(parents=True, exist_ok=True)
        e["CODEX_HOME"] = str(own_dir())
    return e


def chosen(S):
    return S.maker().conf(S).get("brain") == "chatgpt"


def name(S):
    return "ChatGPT" if chosen(S) else "Claude"


def exe(S):
    if S.maker().conf(S).get("chatgpt") == "off":
        raise S.Oops("ChatGPT is not connected. Sign in to your account in Settings, on the home page.")
    x = find()
    if not x:
        raise S.Oops("ChatGPT isn't set up yet. Open Settings on the home page and click Get the ChatGPT tool.")
    return x


def account(S):
    mode, x = S.maker().conf(S).get("chatgpt", "pc"), find()
    out = {"installed": bool(x), "mode": mode, "signed_in": False, "key": False}
    if not x or mode == "off":
        return out
    try:
        r = subprocess.run([x, "login", "status"], capture_output=True, text=True, encoding="utf8", errors="replace", timeout=40, cwd=S.TMP, env=env(S), **S.NOWIN)
        out.update(signed_in=r.returncode == 0, key="api key" in (r.stdout + r.stderr).lower())
    except (OSError, subprocess.TimeoutExpired):
        pass
    return out


def set_account(S, b):
    do, m = b.get("do"), S.maker()
    if do in ("claude", "chatgpt"):
        m.put(S, brain=do)
    elif do == "off":      # only this app stops using ChatGPT; the computer's own sign-in is left alone
        if m.conf(S).get("chatgpt") == "own" and find():
            subprocess.run([find(), "logout"], capture_output=True, timeout=60, cwd=S.TMP, env=env(S), **S.NOWIN)
        m.put(S, chatgpt="off")
    elif do in ("pc", "own"):
        m.put(S, chatgpt=do)
    if do in ("own", "sign-in"):
        if m.conf(S).get("chatgpt") == "off":
            m.put(S, chatgpt="pc")
        subprocess.Popen([exe(S), "login"], cwd=S.TMP, env=env(S), **({"creationflags": 0x10} if os.name == "nt" else {}))
    return state(S)


def state(S):
    return {"brain": "chatgpt" if chosen(S) else "claude", **account(S)}


def get(S, job):
    """Download Codex, for people without the ChatGPT app."""
    if not find():
        n = S.scene().node(S)
        TOOLS.mkdir(parents=True, exist_ok=True)
        S.write_json(TOOLS / "package.json", {"name": "rodiversal-chatgpt", "private": True, "dependencies": {"@openai/codex": VERSION}})
        job.update(note="Downloading the ChatGPT tool", progress=.2)
        r = subprocess.run([n, str(Path(n).with_name("node_modules") / "npm/bin/npm-cli.js"), "install", "--no-audit", "--no-fund"], cwd=TOOLS, capture_output=True, text=True, encoding="utf8", errors="replace", timeout=1800, **S.NOWIN)
        if r.returncode or not find():
            print(r.stderr[-3000:])
            raise S.Oops("The ChatGPT tool couldn't be downloaded. Check your internet and try again.")
    return state(S)


# ---------- the answer form ----------
def strict(x):
    """OpenAI wants every field listed as required, so a field that may be left out becomes one that may be null."""
    x = copy.deepcopy(x)

    def walk(s):
        if s.get("type") == "object":
            need = set(s.get("required") or [])
            for k, v in s.get("properties", {}).items():
                walk(v)
                if k not in need:
                    s["properties"][k] = {"anyOf": [v, {"type": "null"}]}
            s["required"], s["additionalProperties"] = list(s.get("properties", {})), False
        elif s.get("type") == "array":
            walk(s["items"])
        for k in ("minItems", "maxItems", "minLength", "maxLength", "pattern", "format", "minimum", "maximum", "default"):
            if not isinstance(s.get(k), dict):
                s.pop(k, None)
        for v in s.get("anyOf", []):
            walk(v)
    walk(x)
    return x


def tidy(x):
    """Take the nulls out again, so the answer looks the way it does from Claude."""
    if isinstance(x, dict):
        return {k: tidy(v) for k, v in x.items() if v is not None}
    return [tidy(v) for v in x if v is not None] if isinstance(x, list) else x


def ask(S, content, system, schema, sorry, limit=420):
    x, d = exe(S), S.TMP / f"ask-{uuid.uuid4().hex}"
    d.mkdir(parents=True)
    try:
        say, pics = [], []
        for c in content if isinstance(content, list) else [{"type": "text", "text": content}]:
            if c["type"] == "text":
                say.append(c["text"])
            else:
                f = d / f"{len(pics) + 1}.{'png' if c['source']['media_type'].endswith('png') else 'jpg'}"
                f.write_bytes(base64.b64decode(c["source"]["data"]))
                pics.append(f)
                say.append(f"[attached picture {len(pics)}]")
        (d / "form.json").write_text(json.dumps(strict(schema)), "utf8")
        a = [x, "exec", "--ephemeral", "--skip-git-repo-check", "--ignore-user-config", "--ignore-rules", "-s", "read-only", "-C", str(d), "--color", "never", "--json",
             "-c", 'web_search="disabled"', "-c", 'model_reasoning_effort="medium"', "--output-schema", str(d / "form.json"), "-o", str(d / "answer.json")]
        for f in OFF:
            a += ["-c", f"features.{f}=false"]
        for f in pics:
            a += ["-i", str(f)]
        msg = "Answer once, in the form you were given. Don't use any tools. A field you have nothing for is null.\n\nINSTRUCTIONS\n" + system.replace("Claude", "you") + "\n\nMATERIAL\n" + "\n\n".join(say)
        try:
            r = subprocess.run([*a, "-"], input=msg, capture_output=True, text=True, encoding="utf8", errors="replace", timeout=limit, cwd=d, env=env(S), **S.NOWIN)
        except subprocess.TimeoutExpired:
            raise S.Oops("ChatGPT took too long. Try again, or ask for something smaller.")
        try:
            o = json.loads((d / "answer.json").read_text("utf8"))
            if isinstance(o, dict):
                return tidy(o)
        except (OSError, ValueError):
            pass
        raise S.Oops(trouble(r.stdout, r.stderr, sorry.replace("Claude", "ChatGPT")))
    finally:
        shutil.rmtree(d, ignore_errors=True)


def trouble(out, err, sorry):
    m = ""
    for line in out.splitlines():
        try:
            e = json.loads(line)
        except ValueError:
            continue
        if e.get("type") in ("error", "turn.failed"):
            m = str(e.get("message") or (e.get("error") or {}).get("message") or m)
    try:
        m = str(json.loads(m)["error"]["message"])
    except (ValueError, KeyError, TypeError):
        pass
    m = m or err.strip()[-250:]
    if re.search(r"not logged in|log ?in|sign ?in|401|unauthor|token", m, re.I):
        return "Sign in to ChatGPT first, in Settings."
    if re.search(r"usage limit|rate limit|quota|429", m, re.I):
        return "Your ChatGPT plan has reached its limit for now. Try later, or switch to Claude in Settings."
    return sorry + m[:250]
