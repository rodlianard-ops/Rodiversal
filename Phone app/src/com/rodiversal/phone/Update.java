package com.rodiversal.phone;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.regex.*;

/** Asks the computer which phone app it has, and gets it over the same encrypted line. Plain Java, so it can be tried on a computer too. */
public final class Update {
    static final int MOST = 60_000_000;
    public final int code; public final String name; final String sum; final long size;
    private Update(int code, String name, String sum, long size) { this.code = code; this.name = name; this.sum = sum; this.size = size; }

    static HttpURLConnection ask(String base, String pass, String path) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(base + path).openConnection();
        c.setRequestProperty("User-Agent", pass); c.setConnectTimeout(8000); c.setReadTimeout(30000); c.setUseCaches(false);
        if (c.getResponseCode() != 200) { c.disconnect(); throw new IOException("not there"); }
        return c;
    }

    /** The app on the computer when it is newer than this one, else null. An older Rodiversal has no such note, and that is fine. */
    public static Update look(String base, String pass, int mine) {
        try {
            HttpURLConnection c = ask(base, pass, "/phone-app.json");
            ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[2000]; int n;
            try (InputStream in = c.getInputStream()) { while ((n = in.read(b)) >= 0) { o.write(b, 0, n); if (o.size() > 4000) return null; } }
            String s = new String(o.toByteArray(), StandardCharsets.UTF_8);
            Update u = new Update(Integer.parseInt(one(s, "\"code\"\\s*:\\s*(\\d{1,9})")), one(s, "\"name\"\\s*:\\s*\"([0-9.]{1,12})\""), one(s, "\"sha256\"\\s*:\\s*\"([0-9a-f]{64})\""), Long.parseLong(one(s, "\"size\"\\s*:\\s*(\\d{1,9})")));
            return u.code > mine && u.size > 0 && u.size <= MOST ? u : null;
        } catch (IOException | RuntimeException e) { return null; }
    }

    private static String one(String s, String p) { Matcher m = Pattern.compile(p).matcher(s); if (!m.find()) throw new IllegalArgumentException("no " + p); return m.group(1); }

    /** Saves the app in f. Throws, and leaves nothing behind, unless every byte is what the note said. */
    public void get(String base, String pass, File f) throws Exception {
        try {
            MessageDigest d = MessageDigest.getInstance("SHA-256"); long got = 0; byte[] b = new byte[1 << 16]; int n;
            HttpURLConnection c = ask(base, pass, "/Rodiversal.apk");
            try (InputStream in = c.getInputStream(); OutputStream o = new FileOutputStream(f)) {
                while ((n = in.read(b)) >= 0) { got += n; if (got > size) throw new IOException("too much"); d.update(b, 0, n); o.write(b, 0, n); }
            }
            StringBuilder h = new StringBuilder(); for (byte x : d.digest()) h.append(String.format(Locale.ROOT, "%02x", x));
            if (got != size || !h.toString().equals(sum)) throw new IOException("not whole");
        } catch (Exception e) { f.delete(); throw e; }
    }
}
