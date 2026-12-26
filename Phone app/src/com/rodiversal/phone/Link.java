package com.rodiversal.phone;

import java.io.*;
import java.net.*;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.*;
import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;

/** The encrypted line to the computer. Plain Java, so it can be tried on a computer too. */
public final class Link implements Closeable {
    public static final int PORT = 8771, MOST = 65536;
    public static final class WrongCode extends IOException { WrongCode() { super("wrong code"); } }

    final String host, code, pass;
    final int port;
    private byte[] keyId, key;
    private ServerSocket door;
    private final Set<Socket> live = Collections.synchronizedSet(new HashSet<Socket>());

    /** pass: a secret word that must be in every request, so other apps on this phone can't use the line. */
    public Link(String host, int port, String code, String pass) {
        this.host = host; this.port = port; this.pass = pass;
        this.code = code.toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9]", "");
    }

    static byte[] mac(byte[] k, String what, byte[] a, byte[] b) throws Exception {
        Mac m = Mac.getInstance("HmacSHA256");
        m.init(new SecretKeySpec(k, "HmacSHA256"));
        m.update(what.getBytes(StandardCharsets.US_ASCII)); m.update(a); m.update(b);
        return m.doFinal();
    }

    private synchronized byte[] keyFor(byte[] id) throws Exception {
        if (keyId == null || !Arrays.equals(keyId, id)) {
            key = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(new PBEKeySpec(code.toCharArray(), id, 200000, 256)).getEncoded();
            keyId = id;
        }
        return key;
    }

    static final class Lane {
        private final SecretKeySpec k; private long n;
        Lane(byte[] key) { k = new SecretKeySpec(key, "AES"); }
        private Cipher box(int mode) throws Exception {
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(mode, k, new GCMParameterSpec(128, ByteBuffer.allocate(12).putInt(0).putLong(++n).array()));
            return c;
        }
        void send(OutputStream o, byte[] b, int len) throws Exception {
            byte[] x = box(Cipher.ENCRYPT_MODE).doFinal(b, 0, len);
            o.write(ByteBuffer.allocate(4 + x.length).putInt(x.length).put(x).array());
            o.flush();
        }
        /** null when the other side has finished. */
        byte[] take(DataInputStream i) throws Exception {
            int len;
            try { len = i.readInt(); } catch (EOFException e) { return null; }
            if (len < 16 || len > MOST + 16) throw new IOException("bad piece");
            byte[] x = new byte[len];
            i.readFully(x);
            return box(Cipher.DECRYPT_MODE).doFinal(x);
        }
    }

    static final class Wire { Socket s; DataInputStream in; OutputStream out; Lane up, down; }

    Wire open(int wait) throws Exception {
        Wire w = new Wire();
        w.s = new Socket();
        try {
            w.s.setTcpNoDelay(true);
            w.s.connect(new InetSocketAddress(host, port), wait);
            w.s.setSoTimeout(12000);
            w.in = new DataInputStream(new BufferedInputStream(w.s.getInputStream(), MOST));
            w.out = w.s.getOutputStream();
            byte[] hi = new byte[4], id = new byte[8], ns = new byte[16], nc = new byte[16], proof = new byte[32];
            w.in.readFully(hi); w.in.readFully(id); w.in.readFully(ns);
            if (!Arrays.equals(hi, "ROD1".getBytes(StandardCharsets.US_ASCII))) throw new IOException("not Rodiversal");
            new SecureRandom().nextBytes(nc);
            byte[] k = keyFor(id);
            w.out.write(nc); w.out.write(mac(k, "phone", ns, nc)); w.out.flush();
            w.in.readFully(proof);
            if (!MessageDigest.isEqual(proof, mac(k, "pc", ns, nc))) throw new WrongCode();
            w.up = new Lane(mac(k, "up", ns, nc)); w.down = new Lane(mac(k, "down", ns, nc));
            w.s.setSoTimeout(0);
            return w;
        } catch (Exception e) {
            w.s.close();
            throw e;
        }
    }

    /** Throws when the computer can't be reached or the code is wrong. */
    public void test() throws Exception { open(4000).s.close(); }

    /** Opens a door that only this phone can reach. The pages load from there. Returns its number. */
    public int start(int at) throws IOException {
        door = new ServerSocket();
        door.setReuseAddress(true);
        door.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), at), 64);
        Thread t = new Thread(() -> {
            while (!door.isClosed()) {
                try { final Socket s = door.accept(); Thread x = new Thread(() -> carry(s)); x.setDaemon(true); x.start(); }
                catch (IOException e) { if (door.isClosed()) return; }
            }
        });
        t.setDaemon(true); t.start();
        return door.getLocalPort();
    }

    private void carry(final Socket s) {
        live.add(s);
        Wire w = null;
        try {
            s.setTcpNoDelay(true);
            InputStream in = s.getInputStream(); OutputStream out = s.getOutputStream();
            byte[] b = new byte[MOST]; int n = 0;
            s.setSoTimeout(30000);
            while (true) {
                int c = in.read(b, n, b.length - n);
                if (c < 0) return;
                n += c;
                int end = new String(b, 0, n, StandardCharsets.ISO_8859_1).indexOf("\r\n\r\n");
                if (end >= 0) { if (!new String(b, 0, end, StandardCharsets.ISO_8859_1).contains(pass)) return; break; }
                if (n == b.length) return;
            }
            s.setSoTimeout(0);
            Exception no = null;
            for (int go = 0; go < 3 && w == null; go++) {
                try { if (go > 0) Thread.sleep(300 * go); w = open(5000); } catch (WrongCode e) { no = e; break; } catch (Exception e) { no = e; }
            }
            if (w == null) {
                if (no != null) System.err.println("line: " + no);
                byte[] m = "{\"error\":\"I can't reach your computer. Check that it is on, Rodiversal is open and your phone is on the same Wi-Fi.\"}".getBytes(StandardCharsets.UTF_8);
                out.write(("HTTP/1.1 503 Not reachable\r\nContent-Type: application/json\r\nContent-Length: " + m.length + "\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
                out.write(m); out.flush();
                return;
            }
            live.add(w.s);
            final Wire q = w;
            q.up.send(q.out, b, n);
            Thread back = new Thread(() -> {
                try { byte[] x; while ((x = q.down.take(q.in)) != null) { out.write(x); out.flush(); } s.shutdownOutput(); }
                catch (Exception e) { quiet(s); }
                quiet(q.s);
            });
            back.setDaemon(true); back.start();
            while ((n = in.read(b)) >= 0) if (n > 0) q.up.send(q.out, b, n);
            q.s.shutdownOutput();
            back.join(5000);
        } catch (Exception e) { /* one connection ended. The page asks again when it needs to. */ }
        finally { quiet(s); live.remove(s); if (w != null) { quiet(w.s); live.remove(w.s); } }
    }

    static void quiet(Closeable c) { try { c.close(); } catch (IOException e) { /* already closed */ } }

    @Override public void close() {
        if (door != null) quiet(door);
        for (Socket s : live.toArray(new Socket[0])) quiet(s);
    }

    /** Asks the home network which computers run Rodiversal. Each answer is an address and a name. */
    public static List<String[]> find(int port, int wait) {
        Map<String, String> got = new LinkedHashMap<>();
        try (DatagramSocket s = new DatagramSocket()) {
            s.setBroadcast(true);
            byte[] ask = "ROD1?".getBytes(StandardCharsets.US_ASCII);
            Set<InetAddress> to = new LinkedHashSet<>();
            to.add(InetAddress.getByName("255.255.255.255"));
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces()))
                if (n.isUp() && !n.isLoopback()) for (InterfaceAddress a : n.getInterfaceAddresses()) if (a.getBroadcast() != null) to.add(a.getBroadcast());
            long end = System.currentTimeMillis() + wait; int round = 0;
            while (System.currentTimeMillis() < end) {
                if (round++ % 4 == 0) for (InetAddress a : to) try { s.send(new DatagramPacket(ask, ask.length, a, port)); } catch (IOException e) { /* that network can't */ }
                s.setSoTimeout(200);
                try {
                    DatagramPacket p = new DatagramPacket(new byte[200], 200);
                    s.receive(p);
                    if (p.getLength() >= 13 && new String(p.getData(), 0, 5, StandardCharsets.US_ASCII).equals("ROD1!"))
                        got.put(p.getAddress().getHostAddress(), new String(p.getData(), 13, p.getLength() - 13, StandardCharsets.UTF_8));
                } catch (SocketTimeoutException e) { if (!got.isEmpty()) break; }
            }
        } catch (IOException e) { /* no network */ }
        List<String[]> l = new ArrayList<>();
        for (Map.Entry<String, String> e : got.entrySet()) l.add(new String[]{e.getKey(), e.getValue()});
        return l;
    }
}
