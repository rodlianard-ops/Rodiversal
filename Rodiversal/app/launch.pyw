"""Opens Rodiversal with no window. The ROD shortcut runs this."""
import os, shutil, sys, traceback
from pathlib import Path

APP = Path(__file__).resolve().parent
HOME = Path(os.environ.get("LOCALAPPDATA", Path.home())) / "ReelStudio"


def same(a, b):
    try:
        return a.read_bytes() == b.read_bytes()
    except OSError:
        return False


def main():
    HOME.mkdir(parents=True, exist_ok=True)
    log = open(HOME / "rodiversal.log", "w", encoding="utf8", buffering=1)
    sys.stdout = sys.stderr = log
    if not same(APP / "requirements.txt", HOME / "installed.txt"):  # something to install: do that in the open
        os.startfile(APP.parent / "Start Rodiversal.bat")
        return
    remo = HOME / "remotion"
    if (remo / "node_modules" / "remotion").is_dir():
        if not same(APP / "remotion" / "package.json", remo / "package.json"):
            os.startfile(APP.parent / "Start Rodiversal.bat")
            return
        for f in ("index.jsx", "render.mjs"):
            if not same(APP / "remotion" / f, remo / f):
                shutil.copyfile(APP / "remotion" / f, remo / f)
    env = os.environ
    env["RODIVERSAL_REMOTION"] = str(remo)
    env["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"
    env["PATH"] = os.pathsep.join([str(Path(sys.executable).parent), env.get("PATH", ""), str(Path(env.get("ProgramFiles", "C:/Program Files")) / "nodejs"),
                                   str(Path(env.get("LOCALAPPDATA", "")) / "Microsoft/WinGet/Links"), str(Path.home() / ".local/bin")])
    sys.path.insert(0, str(APP))
    import server
    server.main()


try:
    main()
except Exception:
    traceback.print_exc()
    if os.name == "nt":
        import ctypes
        ctypes.windll.user32.MessageBoxW(None, "Rodiversal couldn't start. Open \"Repair tools\" in the Rodiversal folder, then try again.\n\n" + traceback.format_exc()[-500:], "Rodiversal", 0x10010)
    else:
        raise
