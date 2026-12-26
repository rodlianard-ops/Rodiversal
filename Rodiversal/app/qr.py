"""Draws the QR code for the phone app: always version 3 (29 x 29) with level M repair, capital letters and digits."""
SIZE, DATA, FIX, ABC = 29, 44, 26, "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:"
MASKS = (lambda x, y: (x + y) % 2, lambda x, y: y % 2, lambda x, y: x % 3, lambda x, y: (x + y) % 3, lambda x, y: (x // 3 + y // 2) % 2,
         lambda x, y: x * y % 2 + x * y % 3, lambda x, y: (x * y % 2 + x * y % 3) % 2, lambda x, y: ((x + y) % 2 + x * y % 3) % 2)


def times(a, b):
    z = 0
    while b:
        z ^= a if b & 1 else 0
        a = a << 1 ^ (0x11D if a & 128 else 0)
        b >>= 1
    return z


def repair(data):
    g, root = [1], 1
    for _ in range(FIX):
        g = [a ^ times(b, root) for a, b in zip(g + [0], [0] + g)]
        root = times(root, 2)
    left = [0] * FIX
    for d in data:
        k = d ^ left[0]
        left = [a ^ times(c, k) for a, c in zip(left[1:] + [0], g[1:])]
    return left


def words(text):
    bits = "0010" + format(len(text), "09b")
    for i in range(0, len(text), 2):
        p = text[i:i + 2]
        bits += format(ABC.index(p[0]) * 45 + ABC.index(p[1]), "011b") if len(p) == 2 else format(ABC.index(p), "06b")
    if len(bits) > DATA * 8:
        raise ValueError("too long")
    bits += "0" * min(4, DATA * 8 - len(bits))
    bits += "0" * (-len(bits) % 8)
    d = [int(bits[i:i + 8], 2) for i in range(0, len(bits), 8)]
    return d + [(0xEC, 0x11)[i % 2] for i in range(DATA - len(d))]


def fixed(x, y):
    return x < 9 and y < 9 or x >= SIZE - 8 and y < 9 or x < 9 and y >= SIZE - 8 or x == 6 or y == 6 or 20 <= x <= 24 and 20 <= y <= 24


def ugly(m):
    """Lower is easier to scan: no long runs, no solid blocks, about half dark."""
    n = 0
    for line in m + [list(c) for c in zip(*m)]:
        s = "".join(map(str, line))
        n += sum(len(r) - 2 for r in s.replace("01", "0 1").replace("10", "1 0").split() if len(r) >= 5) + 40 * (s.count("10111010000") + s.count("00001011101"))
    n += 3 * sum(m[y][x] == m[y][x + 1] == m[y + 1][x] == m[y + 1][x + 1] for y in range(SIZE - 1) for x in range(SIZE - 1))
    return n + abs(sum(map(sum, m)) * 20 // SIZE ** 2 - 10) * 10


def matrix(text):
    d = words(text)
    bits = "".join(format(c, "08b") for c in d + repair(d)) + "0" * 7
    m = [[0] * SIZE for _ in range(SIZE)]
    for cx, cy in ((3, 3), (SIZE - 4, 3), (3, SIZE - 4)):
        for y in range(-3, 4):
            for x in range(-3, 4):
                m[cy + y][cx + x] = int(max(abs(x), abs(y)) != 2)
    for i in range(8, SIZE - 8):
        m[6][i] = m[i][6] = 1 - i % 2
    for y in range(-2, 3):
        for x in range(-2, 3):
            m[22 + y][22 + x] = int(max(abs(x), abs(y)) != 1)
    cells, right = [], SIZE - 1
    while right >= 1:
        right = 5 if right == 6 else right
        for v in range(SIZE):
            y = SIZE - 1 - v if not (right + 1) & 2 else v
            cells += [(x, y) for x in (right, right - 1) if not fixed(x, y)]
        right -= 2
    best = None
    for k, f in enumerate(MASKS):
        q = [r[:] for r in m]
        for (x, y), b in zip(cells, bits):
            q[y][x] = int(b) ^ (f(x, y) == 0)
        r = k  # level M is 00
        for _ in range(10):
            r = r << 1 ^ (r >> 9) * 0x537
        w = (k << 10 | r) ^ 0x5412
        b = [w >> i & 1 for i in range(15)]
        for i in range(6):
            q[i][8] = b[i]
        q[7][8], q[8][8], q[8][7] = b[6], b[7], b[8]
        for i in range(9, 15):
            q[8][14 - i] = b[i]
        for i in range(8):
            q[8][SIZE - 1 - i] = b[i]
        for i in range(8, 15):
            q[SIZE - 15 + i][8] = b[i]
        q[SIZE - 8][8] = 1
        s = ugly(q)
        if best is None or s < best[0]:
            best = s, q
    return ["".join(map(str, r)) for r in best[1]]
