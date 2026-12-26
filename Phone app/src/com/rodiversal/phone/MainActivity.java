package com.rodiversal.phone;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.app.PendingIntent;
import android.content.*;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.ImageFormat;
import android.graphics.Matrix;
import android.graphics.SurfaceTexture;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.hardware.Camera;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.provider.Settings;
import android.text.InputType;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.net.*;
import java.util.*;

/** Shows Rodiversal from the person's own computer. The video work happens there. */
public class MainActivity extends Activity {
    private static final int DOOR = 8770, FILES = 1, MIC = 2, STORE = 3, SCAN = 4, ALLOW = 5;
    private SharedPreferences keep;
    private Link link;
    private WebView web;
    private FrameLayout root;
    private String pass, base, waiting;
    private boolean dark, busy;
    private ValueCallback<Uri[]> picking;
    private PermissionRequest mic;
    private Camera camera;
    private TextureView film;
    private boolean scanning, updating;
    private Update fresh;
    private static int later;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        keep = getSharedPreferences("computer", MODE_PRIVATE);
        dark = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        pass = "RodiversalPhone/" + UUID.randomUUID().toString().replace("-", "");
        root = new FrameLayout(this);
        setContentView(root);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        int c = back();
        getWindow().setStatusBarColor(c); getWindow().setNavigationBarColor(c);
        if (!dark) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        if (keep.getString("code", "").isEmpty()) ask(""); else connect(keep.getString("host", ""), keep.getString("code", ""));
    }

    // ---------- the first screen ----------
    private int back() { return Color.parseColor(dark ? "#1B1A24" : "#ECE8F4"); }
    private int ink() { return Color.parseColor(dark ? "#F3F1FA" : "#26243A"); }
    private int px(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
    private GradientDrawable round(String color) { GradientDrawable g = new GradientDrawable(); g.setColor(Color.parseColor(color)); g.setCornerRadius(px(26)); return g; }

    private TextView text(String s, int size, boolean bold) {
        TextView t = new TextView(this); t.setText(s); t.setTextSize(size); t.setTextColor(ink()); if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(0, px(6), 0, px(6)); return t;
    }

    private EditText field(String hint, String value, int type) {
        EditText e = new EditText(this); e.setHint(hint); e.setText(value); e.setTextColor(ink()); e.setHintTextColor(Color.parseColor("#8C88A2")); e.setTextSize(19); e.setSingleLine(true); e.setInputType(type);
        e.setBackground(round(dark ? "#2A2936" : "#FFFFFF")); e.setPadding(px(20), px(14), px(20), px(14));
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2); p.topMargin = px(4); p.bottomMargin = px(12); e.setLayoutParams(p); return e;
    }

    private void screen(LinearLayout l) {
        scanning = false; stopCamera();
        root.removeAllViews(); web = null;
        ScrollView s = new ScrollView(this); s.setBackgroundColor(back()); s.setFillViewport(true);
        l.setOrientation(LinearLayout.VERTICAL); l.setGravity(Gravity.CENTER_VERTICAL); l.setPadding(px(26), px(26), px(26), px(26));
        s.addView(l, new ScrollView.LayoutParams(-1, -2)); root.addView(s, new FrameLayout.LayoutParams(-1, -1));
    }

    private void ask(String problem) {
        LinearLayout l = new LinearLayout(this); screen(l);
        ImageView i = new ImageView(this); i.setImageResource(R.mipmap.icon); l.addView(i, new LinearLayout.LayoutParams(px(84), px(84)));
        l.addView(text("Rodiversal", 32, true));
        l.addView(text("On your computer, open Rodiversal, go to Settings and turn on \"Use it on your phone\". Then scan the QR code you see there. You only do this once.", 16, false));
        if (!problem.isEmpty()) { TextView t = text(problem, 16, true); t.setBackground(round(dark ? "#5B3340" : "#FBD9DC")); t.setPadding(px(18), px(12), px(18), px(12)); l.addView(t); }
        if (getPackageManager().hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY)) {
            Button see = new Button(this); see.setText("Scan the QR code"); see.setAllCaps(false); see.setTextSize(18); see.setTypeface(Typeface.DEFAULT_BOLD); see.setTextColor(Color.parseColor("#1D1B33")); see.setBackground(round("#AEB9FF"));
            LinearLayout.LayoutParams sp = new LinearLayout.LayoutParams(-1, px(60)); sp.topMargin = px(10); sp.bottomMargin = px(18); l.addView(see, sp);
            see.setOnClickListener(v -> scan());
        }
        l.addView(text("Or type the code", 15, true));
        final EditText code = field("ABCD-EFGH-JKLM", keep.getString("code", ""), InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_CHARACTERS | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS); l.addView(code);
        l.addView(text("Computer address (you can leave this empty)", 15, true));
        final EditText host = field("192.168.1.20", problem.isEmpty() ? "" : keep.getString("typed", ""), InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI); l.addView(host);
        Button go = new Button(this); go.setText("Connect"); go.setAllCaps(false); go.setTextSize(18); go.setTypeface(Typeface.DEFAULT_BOLD); go.setTextColor(ink()); go.setBackground(round(dark ? "#3A3850" : "#D6D0EA"));
        l.addView(go, new LinearLayout.LayoutParams(-1, px(56)));
        go.setOnClickListener(v -> {
            String c = code.getText().toString().trim(), h = host.getText().toString().trim();
            if (c.replaceAll("[^A-Za-z0-9]", "").length() != 12) { ask("The code has 12 letters and numbers. Check it and type it again."); return; }
            keep.edit().putString("code", c).putString("typed", h).apply();
            connect(h, c);
        });
    }

    // ---------- scanning the QR code ----------
    private void scan() {
        if (checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) { requestPermissions(new String[]{Manifest.permission.CAMERA}, SCAN); return; }
        root.removeAllViews(); web = null; scanning = true;
        FrameLayout f = new FrameLayout(this); f.setBackgroundColor(Color.BLACK); root.addView(f, new FrameLayout.LayoutParams(-1, -1));
        film = new TextureView(this); f.addView(film, new FrameLayout.LayoutParams(-1, -1));
        View box = new View(this); GradientDrawable g = new GradientDrawable(); g.setColor(Color.TRANSPARENT); g.setCornerRadius(px(30)); g.setStroke(px(4), Color.WHITE); box.setBackground(g);
        f.addView(box, new FrameLayout.LayoutParams(px(250), px(250), Gravity.CENTER));
        TextView t = text("Point your phone at the QR code in Settings on your computer", 17, true); t.setTextColor(Color.WHITE); t.setGravity(Gravity.CENTER); t.setBackgroundColor(Color.argb(150, 0, 0, 0)); t.setPadding(px(24), px(20), px(24), px(20));
        f.addView(t, new FrameLayout.LayoutParams(-1, -2, Gravity.TOP));
        Button no = new Button(this); no.setText("Type the code"); no.setAllCaps(false); no.setTextSize(17); no.setTextColor(Color.parseColor("#1D1B33")); no.setBackground(round("#FFFFFF")); no.setOnClickListener(v -> ask(""));
        FrameLayout.LayoutParams p = new FrameLayout.LayoutParams(px(210), px(54), Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL); p.bottomMargin = px(36); f.addView(no, p);
        film.setSurfaceTextureListener(new TextureView.SurfaceTextureListener() {
            @Override public void onSurfaceTextureAvailable(SurfaceTexture s, int w, int h) { startCamera(); }
            @Override public void onSurfaceTextureSizeChanged(SurfaceTexture s, int w, int h) { if (scanning) { stopCamera(); startCamera(); } }
            @Override public boolean onSurfaceTextureDestroyed(SurfaceTexture s) { stopCamera(); return true; }
            @Override public void onSurfaceTextureUpdated(SurfaceTexture s) { }
        });
    }

    private void stopCamera() {
        Camera c = camera; camera = null;
        if (c != null) try { c.setPreviewCallbackWithBuffer(null); c.stopPreview(); } catch (RuntimeException e) { /* already stopped */ } finally { c.release(); }
    }

    private void startCamera() {
        if (!scanning || camera != null || film == null || !film.isAvailable()) return;
        try {
            int id = 0; Camera.CameraInfo info = new Camera.CameraInfo();
            for (int i = 0; i < Camera.getNumberOfCameras(); i++) { Camera.getCameraInfo(i, info); if (info.facing == Camera.CameraInfo.CAMERA_FACING_BACK) { id = i; break; } }
            Camera.getCameraInfo(id, info);
            final Camera c = camera = Camera.open(id);
            Camera.Parameters q = c.getParameters(); Camera.Size best = null;
            for (Camera.Size s : q.getSupportedPreviewSizes()) if (s.width <= 1300 && s.height <= 1000 && (best == null || s.width * s.height > best.width * best.height)) best = s;
            if (best == null) best = q.getPreviewSize();
            final int w = best.width, h = best.height;
            q.setPreviewSize(w, h); q.setPreviewFormat(ImageFormat.NV21);
            List<String> focus = q.getSupportedFocusModes();
            if (focus != null) for (String m : new String[]{Camera.Parameters.FOCUS_MODE_CONTINUOUS_PICTURE, Camera.Parameters.FOCUS_MODE_CONTINUOUS_VIDEO, Camera.Parameters.FOCUS_MODE_AUTO}) if (focus.contains(m)) { q.setFocusMode(m); break; }
            c.setParameters(q);
            int[] turns = {0, 90, 180, 270}; int now = turns[getWindowManager().getDefaultDisplay().getRotation()];
            int turn = info.facing == Camera.CameraInfo.CAMERA_FACING_FRONT ? (360 - (info.orientation + now) % 360) % 360 : (info.orientation - now + 360) % 360;
            c.setDisplayOrientation(turn);
            // fill the screen without stretching the picture
            float cw = turn % 180 == 0 ? w : h, ch = turn % 180 == 0 ? h : w, vw = film.getWidth(), vh = film.getHeight(), z = Math.max(vw / cw, vh / ch);
            Matrix m = new Matrix(); m.setScale(cw * z / vw, ch * z / vh, vw / 2, vh / 2); film.setTransform(m);
            c.setPreviewTexture(film.getSurfaceTexture());
            c.addCallbackBuffer(new byte[w * h * 3 / 2 + w]);
            c.setPreviewCallbackWithBuffer((b, cam) -> new Thread(() -> {
                final String s = b == null ? null : Qr.read(b, w, h);
                runOnUiThread(() -> { if (camera != c) return; if (s == null || !scanned(s)) c.addCallbackBuffer(b); });
            }).start());
            c.startPreview();
        } catch (IOException | RuntimeException e) { stopCamera(); root.post(() -> ask("The camera could not be opened. Close other camera apps and try again, or type the code.")); }
    }

    /** ROD:code:address:port */
    private boolean scanned(String s) {
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("ROD:([A-Z0-9]{12}):([0-9.]*):(\\d{1,5})").matcher(s);
        if (!m.matches()) return false;
        String h = m.group(2).isEmpty() ? "" : m.group(2) + (m.group(3).equals("" + Link.PORT) ? "" : ":" + m.group(3));
        keep.edit().putString("code", m.group(1).replaceAll("(.{4})(.{4})(.{4})", "$1-$2-$3")).putString("typed", "").putString("host", h).apply();
        connect(h, m.group(1));
        return true;
    }

    @Override protected void onPause() { stopCamera(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); startCamera(); }

    private void connect(final String host, final String code) {
        if (busy) return;
        busy = true;
        LinearLayout l = new LinearLayout(this); screen(l); l.setGravity(Gravity.CENTER);
        l.addView(new ProgressBar(this)); TextView t = text("Looking for your computer", 18, true); t.setGravity(Gravity.CENTER); l.addView(t);
        new Thread(() -> {
            Link good = null; boolean wrong = false, any = false;
            List<String> try_ = new ArrayList<>();
            if (!host.isEmpty()) try_.add(host);
            for (int round = 0; round < 2 && good == null; round++) {
                if (round == 1) { List<String> more = new ArrayList<>(); for (String[] f : Link.find(Link.PORT, 4000)) if (!try_.contains(f[0]) || !wrong) more.add(f[0]); try_ = more; }
                for (String h : try_) {
                    Link x = null;
                    try {
                        String[] q = h.split(":"); x = new Link(q[0], q.length > 1 ? Integer.parseInt(q[1]) : Link.PORT, code, pass);
                        x.test(); good = x; keep.edit().putString("host", h).apply(); break;
                    } catch (Link.WrongCode e) { wrong = true; any = true; }
                    catch (Exception e) { /* not this one */ }
                }
            }
            String said = "";
            if (good != null) {
                if (link != null) link.close();
                link = good;
                int p = 0;
                try { p = link.start(DOOR); } catch (IOException e) { try { p = link.start(0); } catch (IOException f) { said = "This phone could not open the page. Close the app and open it again."; } }
                base = "http://127.0.0.1:" + p;
            } else said = wrong && any ? "The code is not right. Check it in Settings on your computer." : "I can't find your computer. Check that it is on, Rodiversal is open, \"Use it on your phone\" is turned on, and your phone is on the same Wi-Fi. If you made a new code, scan it again. If it still fails, type the address from Settings below.";
            final String say = said;
            runOnUiThread(() -> { busy = false; if (isDestroyed()) return; if (say.isEmpty()) { show(); news(); } else ask(say); });
        }).start();
    }

    // ---------- the pages ----------
    private boolean ours(Uri u) { return base != null && u.toString().startsWith(base + "/"); }

    private void show() {
        root.removeAllViews();
        web = new WebView(this); web.setBackgroundColor(back());
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setTextZoom(100);
        s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setSupportZoom(false);
        s.setUserAgentString(s.getUserAgentString() + " " + pass);
        web.addJavascriptInterface(new Bridge(), "RodPhone");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (ours(r.getUrl())) return false;
                String k = r.getUrl().getScheme();
                if (r.hasGesture() && ("https".equals(k) || "http".equals(k))) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { /* no browser */ }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) lost(); }
            @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse e) { if (r.isForMainFrame() && e.getStatusCode() == 503) lost(); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { root.removeAllViews(); web = null; toast("The page used too much memory and was opened again."); show(); return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (picking != null) picking.onReceiveValue(null);
                picking = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                List<String> kinds = new ArrayList<>();
                for (String a : p.getAcceptTypes()) for (String x : a.split(",")) { x = x.trim(); if (x.matches("(image|video|audio)/.*")) kinds.add(x); else if (!x.isEmpty()) kinds.add("application/octet-stream"); }
                if (!kinds.isEmpty()) i.putExtra(Intent.EXTRA_MIME_TYPES, new LinkedHashSet<>(kinds).toArray(new String[0]));
                i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try { startActivityForResult(i, FILES); } catch (ActivityNotFoundException e) { picking = null; cb.onReceiveValue(null); toast("This phone has no app to pick files with."); }
                return true;
            }
            @Override public void onPermissionRequest(PermissionRequest r) {
                if (!ours(r.getOrigin().buildUpon().path("/").build()) || !Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) { r.deny(); return; }
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                else { mic = r; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC); }
            }
        });
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(base + "/");
    }

    // ---------- a newer phone app on the computer ----------
    private int mine() { try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (PackageManager.NameNotFoundException e) { return Integer.MAX_VALUE; } }

    private void news() {
        final String b = base;
        new Thread(() -> {
            final Update u = Update.look(b, pass, mine());
            if (u != null && u.code != later) runOnUiThread(() -> { if (!isFinishing() && !isDestroyed() && !updating) offer(u); });
        }).start();
    }

    private void offer(final Update u) {
        updating = true;
        new AlertDialog.Builder(this).setTitle("Update the phone app?").setMessage("Your computer has a newer phone app, version " + u.name + ". It takes a few seconds. You stay connected and your projects are not touched.")
            .setPositiveButton("Update", (d, w) -> { fresh = u; allowed(true); })
            .setNegativeButton("Later", (d, w) -> { later = u.code; updating = false; })
            .setOnCancelListener(d -> { later = u.code; updating = false; }).show();
    }

    /** Android wants the person to allow this app to install its own updates. That is asked one time. */
    private void allowed(boolean first) {
        if (getPackageManager().canRequestPackageInstalls()) { install(); return; }
        if (!first) { updating = false; toast("Not updated. Your app still works as before."); return; }
        new AlertDialog.Builder(this).setTitle("One switch to turn on").setMessage("Android asks this only the first time. On the next screen, turn on the switch for Rodiversal, then go back.")
            .setPositiveButton("Continue", (d, w) -> {
                try { startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())), ALLOW); }
                catch (ActivityNotFoundException e) { updating = false; toast("This phone does not allow it here. Save the phone app from Settings on your computer instead."); }
            })
            .setNegativeButton("Cancel", (d, w) -> updating = false).setOnCancelListener(d -> updating = false).show();
    }

    private void install() {
        final Update u = fresh; final String b = base;
        if (u == null || b == null) { updating = false; return; }
        toast("Getting the update from your computer");
        new Thread(() -> {
            File f = new File(getCacheDir(), "update.apk"); String say = "";
            try {
                u.get(b, pass, f);
                PackageInfo p = getPackageManager().getPackageArchiveInfo(f.getPath(), 0);
                if (p == null || !getPackageName().equals(p.packageName) || p.versionCode <= mine()) throw new IOException("another app");
                PackageInstaller in = getPackageManager().getPackageInstaller();
                for (PackageInstaller.SessionInfo old : in.getMySessions()) try { in.abandonSession(old.getSessionId()); } catch (RuntimeException e) { /* already gone */ }
                PackageInstaller.SessionParams q = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                q.setAppPackageName(getPackageName()); q.setSize(f.length());
                int id = in.createSession(q);
                try (PackageInstaller.Session s = in.openSession(id)) {
                    try (InputStream i = new FileInputStream(f); OutputStream o = s.openWrite("app", 0, f.length())) { byte[] x = new byte[1 << 16]; int n; while ((n = i.read(x)) >= 0) o.write(x, 0, n); s.fsync(o); }
                    s.commit(PendingIntent.getBroadcast(this, id, new Intent(this, Installed.class), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender());
                }
            } catch (Exception e) { say = "The update could not be downloaded. Your app still works as before."; }
            finally { f.delete(); }
            final String t = say; runOnUiThread(() -> { updating = false; if (!t.isEmpty()) toast(t); });
        }).start();
    }

    private void lost() { root.post(() -> { if (web != null) connect(keep.getString("host", ""), keep.getString("code", "")); }); }
    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }

    @Override public void onBackPressed() { if (scanning) ask(""); else if (web != null && web.canGoBack()) web.goBack(); else super.onBackPressed(); }
    @Override protected void onDestroy() { if (web != null) web.destroy(); if (link != null) link.close(); super.onDestroy(); }

    @Override protected void onActivityResult(int q, int r, Intent d) {
        if (q == ALLOW) { allowed(false); return; }
        if (q != FILES || picking == null) return;
        Uri[] u = null;
        if (r == RESULT_OK && d != null) {
            if (d.getClipData() != null) { u = new Uri[d.getClipData().getItemCount()]; for (int i = 0; i < u.length; i++) u[i] = d.getClipData().getItemAt(i).getUri(); }
            else if (d.getData() != null) u = new Uri[]{d.getData()};
        }
        picking.onReceiveValue(u); picking = null;
    }

    @Override public void onRequestPermissionsResult(int q, String[] p, int[] g) {
        boolean ok = g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED;
        if (q == MIC && mic != null) { if (ok) mic.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); else mic.deny(); mic = null; }
        if (q == SCAN) { if (ok) scan(); else ask("Without the camera you can still type the code. To scan, allow the camera for Rodiversal in your phone's settings."); }
        if (q == STORE && waiting != null) { String w = waiting; waiting = null; if (ok) save(w); else toast("Not saved on this phone. It is still on your computer, in Downloads."); }
    }

    // ---------- finished files, saved in the phone's Download folder ----------
    private final class Bridge {
        @JavascriptInterface public int version() { return mine(); }
        @JavascriptInterface public void save(final String path) {
            if (path == null || !path.matches("/finished(-photos)?/[^/\\\\?#]+")) return;
            runOnUiThread(() -> MainActivity.this.save(path));
        }
    }

    private void save(final String path) {
        if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) { waiting = path; requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, STORE); return; }
        toast("Saving to your phone");
        new Thread(() -> {
            String say;
            try { say = "Saved in your phone's Download folder: " + fetch(path); } catch (Exception e) { say = "It could not be saved on this phone. It is still on your computer, in Downloads."; }
            final String s = say; runOnUiThread(() -> toast(s));
        }).start();
    }

    private String fetch(String path) throws IOException {
        String name = Uri.decode(path.substring(path.lastIndexOf('/') + 1)).replaceAll("[\\\\/:*?\"<>|]", "");
        String type = MimeTypeMap.getSingleton().getMimeTypeFromExtension(name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT));
        if (type == null) type = "application/octet-stream";
        HttpURLConnection c = (HttpURLConnection) new URL(base + path).openConnection();
        c.setRequestProperty("User-Agent", pass); c.setConnectTimeout(8000); c.setReadTimeout(60000);
        if (c.getResponseCode() != 200) throw new IOException("no file");
        long want = c.getContentLengthLong(), got = 0;
        Uri u = null; File f = null; OutputStream o = null;
        try (InputStream in = c.getInputStream()) {
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, name); v.put(MediaStore.MediaColumns.MIME_TYPE, type); v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS); v.put(MediaStore.MediaColumns.IS_PENDING, 1);
                u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                o = u == null ? null : getContentResolver().openOutputStream(u);
            } else {
                File d = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS); d.mkdirs();
                int dot = name.lastIndexOf('.'); String a = dot < 0 ? name : name.substring(0, dot), z = dot < 0 ? "" : name.substring(dot);
                f = new File(d, name); for (int n = 2; f.exists(); n++) f = new File(d, a + " " + n + z);
                o = new FileOutputStream(f);
            }
            if (o == null) throw new IOException("no place");
            byte[] b = new byte[1 << 16]; int n;
            while ((n = in.read(b)) >= 0) { o.write(b, 0, n); got += n; }
            o.close(); o = null;
            if (want >= 0 && got != want) throw new IOException("stopped part way");
            if (u != null) { ContentValues v = new ContentValues(); v.put(MediaStore.MediaColumns.IS_PENDING, 0); getContentResolver().update(u, v, null, null); }
            else MediaScannerConnection.scanFile(this, new String[]{f.getPath()}, new String[]{type}, null);
            return name;
        } catch (IOException | RuntimeException e) {
            if (o != null) Link.quiet(o);
            if (u != null) getContentResolver().delete(u, null, null);
            if (f != null) f.delete();
            throw e;
        }
    }
}
