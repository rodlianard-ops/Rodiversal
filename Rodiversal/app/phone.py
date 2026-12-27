"""Lets the Rodiversal phone app use this program over the home network. Off until the person turns it on in Settings.
Phone and computer prove to each other that they know the same code, without sending it. After that everything is
encrypted (AES-256-GCM, new keys for every connection). S is the running server module."""
import hashlib, hmac, os, re, secrets, socket, socketserver, struct, threading, time
from urllib.parse import urlparse

LETTERS, ROUNDS, MOST = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 200_000, 65536
ON = {"srv": None, "udp": None, "key": b"", "id": b"", "seen": 0, "live": set()}
LK, WAITING = threading.RLock(), threading.BoundedSemaphore(48)
# these open windows on the computer, stop it or change who may use it, so only the computer itself may do them
PC_ONLY = {"/api/settings/chatgpt", "/api/chatgpt/get", "/api/connect", "/api/robot/do", "/api/robot/next", "/api/robot/tell", "/api/scene/get", "/api/quit", "/api/update", "/api/newer", "/api/newer/get", "/api/open-folder", "/api/posts/pick", "/api/posts/project", "/api/posts/look", "/api/settings/claude", "/api/claude/sign-in", "/api/shelf/folder", "/api/phone"}


def port(S):
    return int(os.environ.get("RODIVERSAL_PHONE_PORT") or S.PORT + 1)


def mac(k, *x):
    return hmac.new(k, b"".join(x), hashlib.sha256).digest()


def plain(code):
    return re.sub(r"[^A-Z0-9]", "", str(code).upper())


def read(sock, n):
    b = bytearray()
    while len(b) < n:
        c = sock.recv(n - len(b))
        if not c:
            raise ConnectionError("closed")
        b += c
    return bytes(b)


class Lane:
    """One direction: pieces of up to 64 KB, each one encrypted and checked."""
    def __init__(self, key):
        self.key, self.n = key, 0

    def box(self):
        from Cryptodome.Cipher import AES
        self.n += 1
        return AES.new(self.key, AES.MODE_GCM, nonce=struct.pack(">IQ", 0, self.n))

    def seal(self, b):
        c, t = self.box().encrypt_and_digest(b)
        return struct.pack(">I", len(c) + 16) + c + t

    def take(self, sock):
        n = struct.unpack(">I", read(sock, 4))[0]
        if not 16 <= n <= MOST + 16:
            raise ConnectionError("bad piece")
        b = read(sock, n)
        return self.box().decrypt_and_verify(b[:-16], b[-16:])


def hand(S):
    """The page server for phones: the same pages, minus what belongs to the computer, plus the phone looks."""
    class PhoneH(S.H):
        phone = True

        def ok_origin(self):
            h, o = self.headers.get("Host") or "", self.headers.get("Origin")
            return bool(re.fullmatch(r"127\.0\.0\.1:\d+", h)) and o in (None, "http://" + h)

        def handle_one(self, fn):
            p = urlparse(self.path).path
            if p in PC_ONLY or p == "/api/settings/library" and self.command == "POST":
                self.close_connection = True
                return self.js({"error": "Do this one on your computer."}, 400)
            if p == "/finished/Rodiversal.apk":  # the first phone apps can only save finished files, so the new app comes to them as one
                self.path = "/Rodiversal.apk"
            return super().handle_one(fn)

        def file(self, base, rel, cache=False, ctype=None):
            if ctype or not str(rel).endswith(".html"):
                return super().file(base, rel, cache, ctype)
            b = (base / rel).read_text("utf8").replace("</head>", '<link rel="stylesheet" href="/phone.css"><script src="/phone.js"></script></head>', 1).encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(b)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(b)
    return PhoneH


def serve(S, kind, net, addr):
    """One connection from a phone."""
    if not WAITING.acquire(timeout=8):
        return
    try:
        net.settimeout(10)
        ns = secrets.token_bytes(16)
        net.sendall(b"ROD1" + ON["id"] + ns)
        nc, proof = read(net, 16), read(net, 32)
        k = ON["key"]
        if not k or not hmac.compare_digest(proof, mac(k, b"phone", ns, nc)):
            time.sleep(1)
            net.sendall(b"\0" * 32)
            return
        net.sendall(mac(k, b"pc", ns, nc))
    finally:
        WAITING.release()
    ON["seen"] = time.time()
    up, down = Lane(mac(k, b"up", ns, nc)), Lane(mac(k, b"down", ns, nc))
    net.settimeout(None)
    net.setsockopt(socket.SOL_SOCKET, socket.SO_KEEPALIVE, 1)
    net.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
    app, mine = socket.socketpair()

    def page():
        try:
            kind(app, addr, S.phone_owner)
        except OSError:
            pass
        finally:
            for f in (lambda: app.shutdown(socket.SHUT_RDWR), app.close):
                try:
                    f()
                except OSError:
                    pass

    def back():
        try:
            while b := mine.recv(MOST):
                net.sendall(down.seal(b))
            net.shutdown(socket.SHUT_WR)
        except OSError:
            pass
    with LK:
        ON["live"].add(net)
    t = threading.Thread(target=back, daemon=True)
    try:
        threading.Thread(target=page, daemon=True).start()
        t.start()
        while True:
            mine.sendall(up.take(net))
            ON["seen"] = time.time()
    except (OSError, ValueError):
        pass
    finally:
        try:
            mine.shutdown(socket.SHUT_WR)
        except OSError:
            pass
        t.join(5)
        mine.close()
        with LK:
            ON["live"].discard(net)


def begin(S):
    """Opens the door for phones. Raises Oops with plain words when it can't."""
    with LK:
        if ON["srv"]:
            return
        try:
            import Cryptodome  # noqa: F401
        except ImportError:
            raise S.Oops("One part is missing. Close Rodiversal, run Update downloader, then try again.")
        c = S.maker().conf(S)
        code, pid = c.get("phone_code"), c.get("phone_id")
        if not (code and pid):
            code, pid = "".join(secrets.choice(LETTERS) for _ in range(12)), secrets.token_hex(8)
            S.maker().put(S, phone_code=code, phone_id=pid)
        ON["id"] = bytes.fromhex(pid)
        ON["key"] = hashlib.pbkdf2_hmac("sha256", plain(code).encode(), ON["id"], ROUNDS)
        kind = hand(S)

        class Door(socketserver.BaseRequestHandler):
            def handle(self):
                try:
                    serve(S, kind, self.request, self.client_address)
                except OSError:
                    pass

        class Srv(socketserver.ThreadingTCPServer):
            daemon_threads, allow_reuse_address, request_queue_size = True, os.name != "nt", 64

            def handle_error(self, *a):
                S.traceback.print_exc()

        class Here(socketserver.BaseRequestHandler):
            """Answers a phone that asks which computer on this network runs Rodiversal."""
            def handle(self):
                b, s = self.request
                if b == b"ROD1?":
                    s.sendto(b"ROD1!" + ON["id"] + socket.gethostname()[:40].encode(), self.client_address)
        try:
            ON["srv"] = Srv((os.environ.get("RODIVERSAL_PHONE_HOST", "0.0.0.0"), port(S)), Door)
        except OSError:
            raise S.Oops("Another program is using the place the phone connection needs. Restart your computer and try again.")
        threading.Thread(target=ON["srv"].serve_forever, daemon=True).start()
        try:
            ON["udp"] = socketserver.ThreadingUDPServer((os.environ.get("RODIVERSAL_PHONE_HOST", "0.0.0.0"), port(S)), Here)
            ON["udp"].daemon_threads = True
            threading.Thread(target=ON["udp"].serve_forever, daemon=True).start()
        except OSError:  # the address can still be typed by hand
            ON["udp"] = None


def end():
    with LK:
        for k in ("srv", "udp"):
            s, ON[k] = ON[k], None
            if s:
                s.shutdown()
                s.server_close()
        ON["key"], ON["seen"] = b"", 0
        for n in list(ON["live"]):
            try:
                n.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass


def places():
    out = []
    try:  # the one that is really used comes first. Nothing is sent by this.
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("10.255.255.255", 1))
            out.append(s.getsockname()[0])
    except OSError:
        pass
    try:
        out += [i[4][0] for i in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET)]
    except OSError:
        pass
    return [i for i in dict.fromkeys(out) if re.match(r"10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.", i)][:4]


def state(S):
    c, on = S.maker().conf(S), bool(ON["srv"])
    code = plain(c.get("phone_code") or "")
    at, qr = places() if on else [], []
    if on:
        import qr as q
        qr = q.matrix(f"ROD:{code}:{at[0] if at else ''}:{port(S)}")
    return {"on": on, "qr": qr, "code": "-".join(code[i:i + 4] for i in range(0, len(code), 4)) if on else "", "at": at, "port": port(S), "name": socket.gethostname(), "seen": bool(ON["seen"] and time.time() - ON["seen"] < 60)}


def do(S, b):
    w = b.get("do")
    if w == "on":
        begin(S)
        S.maker().put(S, phone=True)
    elif w == "off":
        S.maker().put(S, phone=False)
        end()
    elif w == "new":  # phones that used the old code are out
        end()
        S.maker().put(S, phone_code="", phone_id="")
        begin(S)
        S.maker().put(S, phone=True)
    return state(S)
