import com.rodiversal.phone.Qr;
import java.awt.image.BufferedImage;
import java.io.File;
import java.nio.file.*;
import java.util.*;

/** TryQr codes.txt [picture.png ...]: each line of codes.txt is the text, a tab, and the squares. Films them badly on purpose. */
public class TryQr {
    public static void main(String[] a) throws Exception {
        Random r = new Random(7); int W = 1280, H = 720; int[] ok = new int[4], all = new int[4], wrong = {0}; long slow = 0, sum = 0; int n = 0;
        List<String> l = Files.readAllLines(Paths.get(a[0]));
        for (int round = 0; round < 6; round++) for (String line : l) for (int hard = 0; hard < 4; hard++) {
            String[] p = line.split("\t"); double px = 6 + r.nextDouble() * 9, tilt = hard * .16, turn = r.nextDouble() * Math.PI * 2;
            double ax = (r.nextDouble() - .5) * tilt * 2, ay = (r.nextDouble() - .5) * tilt * 2, cx = W / 2 + (r.nextDouble() - .5) * 300, cy = H / 2 + (r.nextDouble() - .5) * 60, c = Math.cos(turn), s = Math.sin(turn);
            double[] g = new double[W * H]; int lo = 20 + r.nextInt(40), hi = 150 + r.nextInt(90); double shade = hard * .12;
            for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
                double v = 0;
                for (int k = 0; k < 4; k++) {
                    double dx = (x + (k & 1) * .5 + .25 - cx) / px, dy = (y + (k >> 1) * .5 + .25 - cy) / px, z = 1 + ax * dx / 18 + ay * dy / 18, u = (c * dx + s * dy) / z + 14.5, t = (-s * dx + c * dy) / z + 14.5;
                    int i = (int) Math.floor(u), j = (int) Math.floor(t);
                    v += i >= 0 && j >= 0 && i < 29 && j < 29 ? (p[1].charAt(j * 29 + i) == '1' ? lo : hi) : i >= -4 && j >= -4 && i < 33 && j < 33 ? hi : (((x / 37) ^ (y / 23)) & 1) == 0 ? 50 : 90;
                }
                g[y * W + x] = v / 4 * (1 - shade * x / W);
            }
            for (int b = 0; b < hard; b++) g = soft(g, W, H);
            byte[] o = new byte[W * H]; for (int i = 0; i < o.length; i++) o[i] = (byte) Math.max(0, Math.min(255, g[i] + r.nextGaussian() * (2 + hard * 4)));
            long t = System.nanoTime(); String got = Qr.read(o, W, H); t = System.nanoTime() - t; slow = Math.max(slow, t); sum += t; n++;
            all[hard]++; if (p[0].equals(got)) ok[hard]++; else if (got != null) wrong[0]++;
        }
        for (int i = 0; i < 4; i++) System.out.println("level " + i + ": " + ok[i] + " of " + all[i]);
        int fake = 0; for (int i = 0; i < 40; i++) { byte[] o = new byte[W * H]; if (i % 2 == 0) r.nextBytes(o); else for (int q = 0; q < o.length; q++) o[q] = (byte) ((q / 9 * (i + 3)) ^ (q / W / 7 * 91)); if (Qr.read(o, W, H) != null) fake++; }
        System.out.println("wrong " + wrong[0] + " fake " + fake + " average ms " + sum / n / 1000000 + " slowest " + slow / 1000000);
        for (int i = 1; i < a.length; i++) {
            BufferedImage m = javax.imageio.ImageIO.read(new File(a[i])); int w = m.getWidth(), h = m.getHeight(); byte[] o = new byte[w * h];
            for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { int q = m.getRGB(x, y); o[y * w + x] = (byte) (((q >> 16 & 255) * 3 + (q >> 8 & 255) * 6 + (q & 255)) / 10); }
            System.out.println("picture " + Qr.read(o, w, h));
        }
    }
    static double[] soft(double[] g, int w, int h) { double[] o = g.clone(); for (int y = 1; y < h - 1; y++) for (int x = 1; x < w - 1; x++) { double v = 0; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) v += g[(y + j) * w + x + i]; o[y * w + x] = v / 9; } return o; }
}
