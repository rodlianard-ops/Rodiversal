package com.rodiversal.phone;

import java.util.*;

/** Reads the QR code that Rodiversal shows in Settings (version 3, level M). Plain Java, so it can be tried on a computer too. */
public final class Qr {
    private static final int N = 29, WORDS = 70, FIX = 26;
    private static final String ABC = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";
    private static final int[] EXP = new int[512], LOG = new int[256];
    static { int x = 1; for (int i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11D; } for (int i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; }

    private final int w, h;
    private final boolean[] dark;

    /** The text, or null when no code can be read. g: brightness of every point, row by row. */
    public static String read(byte[] g, int w, int h) {
        for (int soft = 1; soft >= 0; soft--) try { String s = new Qr(g, w, h, soft).look(); if (s != null) return s; } catch (RuntimeException e) { /* not in this one */ }
        try { return new Qr(g, w, h, 2).look(); } catch (RuntimeException e) { return null; }
    }

    /** soft: how much to smooth away camera grain first. */
    private Qr(byte[] g, int w, int h, int soft) {
        this.w = w; this.h = h; dark = new boolean[w * h];
        int[] sum = new int[(w + 1) * (h + 1)];
        for (int y = 0; y < h; y++) { int row = 0; for (int x = 0; x < w; x++) { row += g[y * w + x] & 255; sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row; } }
        int r = Math.max(12, Math.min(w, h) / 12);
        for (int y = 0; y < h; y++) {
            int a = Math.max(0, y - r), b = Math.min(h, y + r + 1);
            for (int x = 0; x < w; x++) {
                int c = Math.max(0, x - r), d = Math.min(w, x + r + 1);
                int s = sum[b * (w + 1) + d] - sum[a * (w + 1) + d] - sum[b * (w + 1) + c] + sum[a * (w + 1) + c];
                int e = Math.max(0, y - soft), f = Math.min(h, y + soft + 1), i = Math.max(0, x - soft), j = Math.min(w, x + soft + 1);
                int v = sum[f * (w + 1) + j] - sum[e * (w + 1) + j] - sum[f * (w + 1) + i] + sum[e * (w + 1) + i];
                dark[y * w + x] = (double) v / ((f - e) * (j - i)) < .93 * s / ((double) (b - a) * (d - c));
            }
        }
    }

    private boolean at(double x, double y) { int a = (int) Math.floor(x), b = (int) Math.floor(y); return a >= 0 && b >= 0 && a < w && b < h && dark[b * w + a]; }

    // ---------- the three big corner squares ----------
    private static final class Spot { double x, y, m; int n = 1; Spot(double x, double y, double m) { this.x = x; this.y = y; this.m = m; } }

    private static boolean like(int[] c) {
        int s = c[0] + c[1] + c[2] + c[3] + c[4]; if (s < 9) return false;
        double m = s / 7.0, t = m * .6;
        return Math.abs(c[0] - m) < t && Math.abs(c[1] - m) < t && Math.abs(c[2] - 3 * m) < 2.2 * t && Math.abs(c[3] - m) < t && Math.abs(c[4] - m) < t;
    }

    /** Goes both ways from a dark point and measures the five stripes. Returns {middle, size of one square} or null. */
    private double[] cross(int x, int y, int dx, int dy, double most) {
        if (!at(x, y)) return null;
        int[] c = new int[5]; int i = 0, up = 0;
        for (int k = 2; k >= 0; k--) { boolean want = k != 1; while (in(x - dx * i, y - dy * i) && at(x - dx * i, y - dy * i) == want) { c[k]++; i++; if (c[k] > most) return null; } if (k == 2) up = c[2]; }
        i = 1;
        for (int k = 2; k < 5; k++) { boolean want = k != 3; while (in(x + dx * i, y + dy * i) && at(x + dx * i, y + dy * i) == want) { c[k]++; i++; if (c[k] > most) return null; } }
        if (!like(c)) return null;
        return new double[]{(dx != 0 ? x : y) - up + 1 + c[2] / 2.0, (c[0] + c[1] + c[2] + c[3] + c[4]) / 7.0};
    }
    private boolean in(int x, int y) { return x >= 0 && y >= 0 && x < w && y < h; }

    private List<Spot> spots() {
        List<Spot> l = new ArrayList<>();
        for (int y = 0; y < h; y += 2) {
            int[] c = new int[5]; boolean now = false; int run = 0;
            for (int x = 0; x <= w; x++) {
                boolean d = x < w && dark[y * w + x];
                if (x < w && d == now) { run++; continue; }
                System.arraycopy(c, 1, c, 0, 4); c[4] = run;
                if (now && like(c)) spot(l, (int) (x - c[4] - c[3] - c[2] / 2.0), y, c);
                now = d; run = 1;
            }
        }
        List<Spot> good = new ArrayList<>(); for (Spot s : l) if (s.n > 1) good.add(s);
        Collections.sort(good, (a, b) -> b.n - a.n);
        return good.size() > 12 ? good.subList(0, 12) : good;
    }

    private void spot(List<Spot> l, int x, int y, int[] c) {
        double most = c[2] * 2 + 4, m;
        double[] v = cross(x, y, 0, 1, most); if (v == null) return;
        double[] q = cross(x, (int) v[0], 1, 0, most); if (q == null) return;
        if (v[1] > q[1] * 2 || q[1] > v[1] * 2) return;
        m = (v[1] + q[1]) / 2;
        for (Spot s : l) if (Math.abs(s.x - q[0]) < m * 2 && Math.abs(s.y - v[0]) < m * 2) { s.x = (s.x * s.n + q[0]) / (s.n + 1); s.y = (s.y * s.n + v[0]) / (s.n + 1); s.m = (s.m * s.n + m) / (s.n + 1); s.n++; return; }
        l.add(new Spot(q[0], v[0], m));
    }

    private String look() {
        List<Spot> l = spots();
        for (int a = 0; a < l.size(); a++) for (int b = a + 1; b < l.size(); b++) for (int c = b + 1; c < l.size(); c++) {
            String s = three(l.get(a), l.get(b), l.get(c)); if (s != null) return s;
        }
        return null;
    }

    private static double gap(Spot a, Spot b) { return Math.hypot(a.x - b.x, a.y - b.y); }

    private String three(Spot a, Spot b, Spot c) {
        double ab = gap(a, b), bc = gap(b, c), ac = gap(a, c); Spot o, p, q; // o: the corner between the other two
        if (bc >= ab && bc >= ac) { o = a; p = b; q = c; } else if (ac >= ab) { o = b; p = a; q = c; } else { o = c; p = a; q = b; }
        double big = Math.max(a.m, Math.max(b.m, c.m)), small = Math.min(a.m, Math.min(b.m, c.m));
        if (big > small * 2.2) return null;
        double d1 = gap(o, p), d2 = gap(o, q); if (d1 > d2 * 2.2 || d2 > d1 * 2.2) return null;
        double near = (d1 + d2) / 2 / 22 / ((a.m + b.m + c.m) / 3); if (near < .5 || near > 1.7) return null;
        if ((p.x - o.x) * (q.y - o.y) - (p.y - o.y) * (q.x - o.x) < 0) { Spot t = p; p = q; q = t; }
        double ux = (p.x - o.x) / 22, uy = (p.y - o.y) / 22, vx = (q.x - o.x) / 22, vy = (q.y - o.y) / 22;
        double ex = o.x + 19 * (ux + vx), ey = o.y + 19 * (uy + vy);
        // the small square near the fourth corner shows how the code is tilted
        List<double[]> found = new ArrayList<>();
        for (double i = -5; i <= 5; i += .25) for (double j = -5; j <= 5; j += .25) {
            double x = ex + i * ux + j * vx, y = ey + i * uy + j * vy; int n = 0;
            for (int r = -2; r <= 2; r++) for (int s = -2; s <= 2; s++) if (at(x + s * ux + r * vx, y + s * uy + r * vy) == (Math.max(Math.abs(r), Math.abs(s)) != 1)) n++;
            if (n >= 20) found.add(new double[]{n, x, y});
        }
        Collections.sort(found, (m, n) -> Double.compare(n[0], m[0]));
        List<double[]> tries = new ArrayList<>();
        for (double[] f : found) {
            boolean had = false; for (double[] t : tries) if (Math.hypot(t[1] - f[1], t[2] - f[2]) < Math.hypot(ux, uy) * 1.2) { if (f[0] == t[0]) { t[3] += f[1]; t[4] += f[2]; t[5]++; } had = true; break; }
            if (!had && tries.size() < 6) tries.add(new double[]{f[0], f[1], f[2], f[1], f[2], 1});
        }
        for (double[] t : tries) { String s = grid(o, p, q, t[3] / t[5], t[4] / t[5], 22.5); if (s != null) return s; }
        return grid(o, p, q, p.x + q.x - o.x, p.y + q.y - o.y, 25.5);
    }

    /** Solves the tilt from four known points, then looks at the middle of every little square. */
    private String grid(Spot o, Spot p, Spot q, double x4, double y4, double k) {
        double[][] f = {{3.5, 3.5, o.x, o.y}, {25.5, 3.5, p.x, p.y}, {3.5, 25.5, q.x, q.y}, {k, k, x4, y4}}, m = new double[8][9];
        for (int i = 0; i < 4; i++) {
            double x = f[i][0], y = f[i][1], a = f[i][2], b = f[i][3];
            m[2 * i] = new double[]{x, y, 1, 0, 0, 0, -a * x, -a * y, a}; m[2 * i + 1] = new double[]{0, 0, 0, x, y, 1, -b * x, -b * y, b};
        }
        for (int i = 0; i < 8; i++) {
            int best = i; for (int r = i + 1; r < 8; r++) if (Math.abs(m[r][i]) > Math.abs(m[best][i])) best = r;
            double[] t = m[i]; m[i] = m[best]; m[best] = t; if (Math.abs(m[i][i]) < 1e-9) return null;
            for (int r = 0; r < 8; r++) if (r != i) { double z = m[r][i] / m[i][i]; if (z != 0) for (int c = i; c < 9; c++) m[r][c] -= z * m[i][c]; }
        }
        double[] s = new double[8]; for (int i = 0; i < 8; i++) s[i] = m[i][8] / m[i][i];
        boolean[][] g = new boolean[N][N];
        for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) {
            int n = 0;
            for (double[] e : new double[][]{{.5, .5}, {.5, .5}, {.3, .5}, {.7, .5}, {.5, .3}, {.5, .7}}) { double a = x + e[0], b = y + e[1], z = s[6] * a + s[7] * b + 1; if (at((s[0] * a + s[1] * b + s[2]) / z, (s[3] * a + s[4] * b + s[5]) / z)) n++; }
            g[y][x] = n > 3 || n == 3 && at((s[0] * (x + .5) + s[1] * (y + .5) + s[2]) / (s[6] * (x + .5) + s[7] * (y + .5) + 1), (s[3] * (x + .5) + s[4] * (y + .5) + s[5]) / (s[6] * (x + .5) + s[7] * (y + .5) + 1));
        }
        return text(g);
    }

    // ---------- from little squares to text ----------
    private static boolean fixed(int x, int y) { return x < 9 && y < 9 || x >= N - 8 && y < 9 || x < 9 && y >= N - 8 || x == 6 || y == 6 || x >= 20 && x <= 24 && y >= 20 && y <= 24; }

    private static boolean mask(int k, int x, int y) {
        switch (k) {
            case 0: return (x + y) % 2 == 0; case 1: return y % 2 == 0; case 2: return x % 3 == 0; case 3: return (x + y) % 3 == 0;
            case 4: return (x / 3 + y / 2) % 2 == 0; case 5: return x * y % 2 + x * y % 3 == 0; case 6: return (x * y % 2 + x * y % 3) % 2 == 0; default: return ((x + y) % 2 + x * y % 3) % 2 == 0;
        }
    }

    private static String text(boolean[][] g) {
        int one = 0, two = 0, best = 99, k = 0;
        for (int i = 0; i < 15; i++) {
            boolean a = i < 6 ? g[i][8] : i == 6 ? g[7][8] : i == 7 ? g[8][8] : i == 8 ? g[8][7] : g[8][14 - i], b = i < 8 ? g[8][N - 1 - i] : g[N - 15 + i][8];
            if (a) one |= 1 << i; if (b) two |= 1 << i;
        }
        for (int i = 0; i < 8; i++) {
            int r = i; for (int j = 0; j < 10; j++) r = r << 1 ^ (r >> 9) * 0x537;
            int f = (i << 10 | r) ^ 0x5412, d = Math.min(Integer.bitCount(f ^ one), Integer.bitCount(f ^ two)); if (d < best) { best = d; k = i; }
        }
        if (best > 3) return null;
        int[] c = new int[WORDS]; int n = 0;
        for (int right = N - 1; right >= 1; right -= 2) {
            if (right == 6) right = 5;
            for (int v = 0; v < N; v++) for (int j = 0; j < 2; j++) {
                int x = right - j, y = ((right + 1) & 2) == 0 ? N - 1 - v : v;
                if (fixed(x, y)) continue;
                if (n < WORDS * 8 && g[y][x] != mask(k, x, y)) c[n >> 3] |= 128 >> (n & 7);
                n++;
            }
        }
        if (!repair(c)) return null;
        int[] at = {0}; if (bits(c, at, 4) != 2) return null;
        int len = bits(c, at, 9); if (len > 61) return null;
        StringBuilder s = new StringBuilder();
        for (; len > 1; len -= 2) { int v = bits(c, at, 11); if (v >= 2025) return null; s.append(ABC.charAt(v / 45)).append(ABC.charAt(v % 45)); }
        if (len == 1) { int v = bits(c, at, 6); if (v >= 45) return null; s.append(ABC.charAt(v)); }
        return s.toString();
    }

    private static int bits(int[] c, int[] at, int n) { int v = 0; while (n-- > 0) { v = v << 1 | c[at[0] >> 3] >> (7 - (at[0] & 7)) & 1; at[0]++; } return v; }
    private static int mul(int a, int b) { return a == 0 || b == 0 ? 0 : EXP[LOG[a] + LOG[b]]; }
    private static int div(int a, int b) { return a == 0 ? 0 : EXP[LOG[a] + 255 - LOG[b]]; }

    private static boolean checks(int[] c, int[] syn) { boolean ok = true; for (int i = 0; i < FIX; i++) { int s = 0; for (int v : c) s = mul(s, EXP[i]) ^ v; syn[i] = s; ok &= s == 0; } return ok; }

    /** Puts back up to 13 wrong pieces (Reed-Solomon). */
    private static boolean repair(int[] c) {
        int[] syn = new int[FIX]; if (checks(c, syn)) return true;
        int[] loc = new int[FIX + 1], old = new int[FIX + 1]; loc[0] = old[0] = 1; int len = 0, gap = 1, last = 1;
        for (int i = 0; i < FIX; i++) {
            int d = syn[i]; for (int j = 1; j <= len; j++) d ^= mul(loc[j], syn[i - j]);
            if (d == 0) { gap++; continue; }
            int[] was = loc.clone(); int z = div(d, last);
            for (int j = 0; j + gap <= FIX; j++) loc[j + gap] ^= mul(z, old[j]);
            if (2 * len <= i) { len = i + 1 - len; old = was; last = d; gap = 1; } else gap++;
        }
        if (len > FIX / 2) return false;
        int[] val = new int[FIX]; for (int i = 0; i < FIX; i++) for (int j = 0; j <= Math.min(i, len); j++) val[i] ^= mul(loc[j], syn[i - j]);
        int hit = 0;
        for (int p = 0; p < WORDS; p++) {
            int inv = EXP[(255 - p) % 255], e = 0, up = 0, dn = 0;
            for (int j = len; j >= 0; j--) e = mul(e, inv) ^ loc[j];
            if (e != 0) continue;
            hit++;
            for (int j = FIX - 1; j >= 0; j--) up = mul(up, inv) ^ val[j];
            for (int j = 1; j <= len; j += 2) { int t = loc[j]; for (int q = 0; q < j - 1; q++) t = mul(t, inv); dn ^= t; }
            if (dn == 0) return false;
            c[WORDS - 1 - p] ^= mul(EXP[p], div(up, dn));
        }
        return hit == len && checks(c, syn);
    }
}
