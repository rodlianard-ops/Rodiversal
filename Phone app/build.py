"""python build.py <android tools> <logo.svg> <key folder> <out.apk>: builds and signs the phone app. The key folder must be kept:
a new version only installs over the old one when it is signed with the same key."""
import os, secrets, shutil, subprocess, sys, tempfile, zipfile
from pathlib import Path
T, logo, K, out = map(Path, sys.argv[1:5]); here = Path(__file__).parent
f = lambda n: next(T.rglob(n))
jbin, jar = f("javac.exe").parent, f("android.jar"); env = {**os.environ, "JAVA_HOME": str(jbin.parent), "PATH": f"{jbin};{os.environ['PATH']}"}
def run(*a):
    p = subprocess.run([str(x) for x in a], env=env, capture_output=True, text=True)
    if p.returncode: sys.exit(f"{Path(str(a[0])).name} failed:\n{p.stdout[-3000:]}\n{p.stderr[-3000:]}")
    return p.stdout + p.stderr
W = Path(tempfile.mkdtemp(prefix="rodapk")); R = W / "res"
def w(p, s): (R / p).parent.mkdir(parents=True, exist_ok=True); (R / p).write_text(s, "utf8")
w("xml/net.xml", '<network-security-config><base-config cleartextTrafficPermitted="false"/><domain-config cleartextTrafficPermitted="true"><domain includeSubdomains="false">127.0.0.1</domain></domain-config></network-security-config>')
w("values/s.xml", '<resources><color name="blue">#2447F0</color><style name="App" parent="@android:style/Theme.DeviceDefault.Light.NoActionBar"/></resources>')
w("values-night/s.xml", '<resources><style name="App" parent="@android:style/Theme.DeviceDefault.NoActionBar"/></resources>')
w("mipmap-anydpi-v26/icon.xml", '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/blue"/><foreground android:drawable="@mipmap/fore"/></adaptive-icon>')
edge = Path(os.environ["ProgramFiles(x86)"]) / "Microsoft/Edge/Application/msedge.exe"; svg = logo.read_text("utf8")
def draw(name, size, part, bare):
    s = svg.replace("<svg ", f'<svg width="{round(size * part)}" height="{round(size * part)}" ', 1); s = s.replace('<rect width="256" height="256" rx="54" fill="#2447f0"/>', "") if bare else s
    h = W / f"{name}.html"; h.write_text(f'<body style="margin:0;width:{size}px;height:{size}px;display:grid;place-items:center">{s}', "utf8"); o = R / f"mipmap-xxxhdpi/{name}.png"; o.parent.mkdir(parents=True, exist_ok=True)
    run(edge, "--headless=new", "--disable-gpu", "--force-device-scale-factor=1", "--default-background-color=00000000", f"--user-data-dir={W / 'edge'}", "--hide-scrollbars", f"--window-size={size},{size}", f"--screenshot={o}", h.as_uri()); assert o.stat().st_size > 500
draw("icon", 192, .94, False); draw("fore", 432, .56, True)
run(f("aapt2.exe"), "compile", "--dir", R, "-o", W / "res.zip")
run(f("aapt2.exe"), "link", "-I", jar, "--manifest", here / "AndroidManifest.xml", "-o", W / "a.apk", "--java", W / "gen", W / "res.zip")
C = W / "classes"; C.mkdir(); src = [*(here / "src").rglob("*.java"), *(W / "gen").rglob("*.java")]
print(run(jbin / "javac.exe", "-nowarn", "-Xlint:-options", "-source", "8", "-target", "8", "-encoding", "utf8", "-bootclasspath", f'{jar};{f("core-lambda-stubs.jar")}', "-d", C, *src).strip())
run(f("d8.bat"), "--release", "--min-api", "26", "--lib", jar, "--output", W, *C.rglob("*.class"))
with zipfile.ZipFile(W / "a.apk", "a", zipfile.ZIP_DEFLATED) as z: z.write(W / "classes.dex", "classes.dex")
run(f("zipalign.exe"), "-f", "4", W / "a.apk", W / "b.apk")
K.mkdir(parents=True, exist_ok=True); ks, pw = K / "signing key.jks", K / "signing key password.txt"
if not ks.exists():
    pw.write_text(secrets.token_urlsafe(24), "utf8")
    run(jbin / "keytool.exe", "-genkeypair", "-keystore", ks, "-storepass:file", pw, "-keypass:file", pw, "-alias", "rodiversal", "-keyalg", "RSA", "-keysize", "3072", "-validity", "12000", "-dname", "CN=Rodiversal")
out.parent.mkdir(parents=True, exist_ok=True)
run(f("apksigner.bat"), "sign", "--ks", ks, "--ks-pass", f"file:{pw}", "--out", W / "c.apk", W / "b.apk"); shutil.copyfile(W / "c.apk", out)
print(run(f("apksigner.bat"), "verify", "--verbose", "--min-sdk-version", "26", out).strip()[:300])
print("\n".join(l for l in run(f("aapt2.exe"), "dump", "badging", out).splitlines() if l.startswith(("package", "sdkV", "targetS", "uses-perm", "application:", "launchable"))))
print(out.stat().st_size // 1024, "KB"); shutil.copyfile(R / "mipmap-xxxhdpi/icon.png", out.with_name("icon check.png")); shutil.copyfile(R / "mipmap-xxxhdpi/fore.png", out.with_name("fore check.png")); shutil.rmtree(W, ignore_errors=True)
