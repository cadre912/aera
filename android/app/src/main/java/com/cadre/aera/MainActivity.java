package com.cadre.aera;

import android.app.*;
import android.content.*;
import android.content.res.Configuration;
import android.graphics.*;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.*;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import androidx.credentials.*;
import androidx.credentials.exceptions.*;
import com.google.android.libraries.identity.googleid.*;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

/** Draws AERA's bundled screens and gives them the phone's own features through {@link Bridge}. */
public class MainActivity extends Activity {
  // Never change this origin: test build 1 stored its data under it.
  static final String HOST = "appassets.androidplatform.net";
  static final int PICK = 1, NOTIFY = 4, TAB = 5;
  static final Set<String> LINKS = new HashSet<>(Arrays.asList("www.instagram.com", "cadre.website", "console.groq.com"));
  final ExecutorService io = Executors.newFixedThreadPool(3);
  FrameLayout root; WebView web; Store store; Cloud cloud; ValueCallback<Uri[]> picker; int top, bottom;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    Trace.start(getFilesDir()); Reminders.channels(this);
    store = new Store(this); cloud = new Cloud(store);
    root = new FrameLayout(this);
    paint(getColor(R.color.bg), getColor(R.color.bg));
    setContentView(root);
    if (Build.VERSION.SDK_INT >= 29) getWindow().setNavigationBarContrastEnforced(false);
    if (Build.VERSION.SDK_INT >= 30) {
      getWindow().setDecorFitsSystemWindows(false);
      root.setOnApplyWindowInsetsListener((v, i) -> {
        android.graphics.Insets s = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
        v.setPadding(s.left, s.top, s.right, s.bottom);
        return WindowInsets.CONSUMED;
      });
    } else root.setFitsSystemWindows(true);
    if (Build.VERSION.SDK_INT >= 33)
      getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
    hideRecents();
    start();
  }

  void start() {
    session(0, false); // whatever ended the screens also ended a focus session, so the phone must not stay locked
    web = new WebView(this);
    CookieManager.getInstance().setAcceptCookie(false); // AERA uses none
    web.setBackgroundColor(bottom); // solid, so the phone never has to blend the page with what is behind it
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true); // only to move data out of test build 1
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setGeolocationEnabled(false);
    s.setTextZoom(100);
    web.addJavascriptInterface(new Bridge(), "AeraShell");
    web.setWebViewClient(new WebViewClient() {
      // Only files inside the APK are ever served. Everything else is refused.
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        String p = r.getUrl().getPath();
        if (HOST.equals(r.getUrl().getHost()) && p != null) try { return new WebResourceResponse(mime(p), "utf-8", getAssets().open("html" + p)); } catch (IOException ignored) {}
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { root.removeView(v); v.destroy(); start(); return true; }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { // profile photo
        if (picker != null) picker.onReceiveValue(null);
        picker = cb;
        if (launch(new Intent(Intent.ACTION_GET_CONTENT).setType("image/*"), PICK)) return true;
        picker = null; return false;
      }
    });
    root.addView(web, new FrameLayout.LayoutParams(-1, -1));
    web.loadUrl("https://" + HOST + "/index.html");
  }

  /** Reports a result to the screens. */
  void tell(String what, Object value) {
    // Older WebViews treat these two characters as line ends, which would break the call
    String v = (value instanceof String ? JSONObject.quote((String) value) : String.valueOf(value)).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029");
    runOnUiThread(() -> { if (!isDestroyed()) web.evaluateJavascript("onShell(" + JSONObject.quote(what) + "," + v + ")", null); });
  }
  boolean launch(Intent i, int code) {
    try { startActivityForResult(i.getAction().equals(Intent.ACTION_VIEW) ? i : i.addCategory(Intent.CATEGORY_OPENABLE), code); return true; }
    catch (ActivityNotFoundException e) { tell("toast", "No app on this phone can do that."); return false; }
  }

  class Bridge {
    /** Two things stay out of the screens' reach: the AI key and the account session. */
    private boolean secret(String k) { k = Store.plain(k); return k.equals("vero_key") || k.equals(Cloud.SESSION); }
    @JavascriptInterface public String get(String k) { return secret(k) ? "" : store.get(k); }
    @JavascriptInterface public boolean set(String k, String v) { return !secret(k) && store.set(k, v); }
    @JavascriptInterface public boolean pinOn() { return store.pinOn(); }
    @JavascriptInterface public boolean pinSet(String p) { boolean ok = store.pinSet(p); hideRecents(); return ok; }
    @JavascriptInterface public void pinImport(String h) { store.pinImport(h); hideRecents(); }
    @JavascriptInterface public void pinClear() { store.pinClear(); hideRecents(); }
    @JavascriptInterface public boolean pinTry(String p) { return store.pinTry(p); }
    @JavascriptInterface public int pinWait() { return store.pinWait(); }

    @JavascriptInterface public void color(String a, String b) { try { int x = Color.parseColor(a), y = Color.parseColor(b); runOnUiThread(() -> paint(x, y)); } catch (IllegalArgumentException ignored) {} }
    @JavascriptInterface public void awake(boolean on) {
      runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
    }
    @JavascriptInterface public void session(double end, boolean lock) { runOnUiThread(() -> MainActivity.this.session((long) end, lock)); }
    @JavascriptInterface public boolean held() { return MainActivity.this.held(); }
    /** With the ringer off, Android gives no sign of a call. */
    @JavascriptInterface public boolean quiet() { return getSystemService(android.media.AudioManager.class).getRingerMode() != android.media.AudioManager.RINGER_MODE_NORMAL; }
    @JavascriptInterface public void buzz(String p) {
      Vibrator v = getSystemService(Vibrator.class);
      if (v == null || !v.hasVibrator()) return;
      try {
        String[] s = p.split(","); long[] t = new long[s.length + 1];
        for (int i = 0; i < s.length; i++) t[i + 1] = Math.max(0, Math.min(1000, Long.parseLong(s[i].trim())));
        if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(t, -1)); else v.vibrate(t, -1);
      } catch (RuntimeException ignored) {}
    }
    @JavascriptInterface public void openUrl(String u) {
      Uri x = Uri.parse(u);
      if (!"https".equals(x.getScheme()) || !LINKS.contains(x.getHost())) return;
      runOnUiThread(() -> {
        Intent i = new Intent(Intent.ACTION_VIEW, x);
        if (!"console.groq.com".equals(x.getHost())) { launch(i, 0); return; }
        // A browser tab that slides over AERA and leaves the guide's steps in view. Browsers without this open the page as usual.
        Bundle b = new Bundle(); b.putBinder("android.support.customtabs.extra.SESSION", null);
        launch(i.putExtras(b).putExtra("androidx.browser.customtabs.extra.INITIAL_ACTIVITY_HEIGHT_PX", Math.round(root.getHeight() - root.getPaddingTop() - 132 * getResources().getDisplayMetrics().density)), TAB);
      });
    }

    @JavascriptInterface public void share() { share("I’m using AERA to use my time well. A better you, every day: https://cadre.website"); }
    @JavascriptInterface public void shareCode(String c) {
      if (c != null && c.matches("[A-Z2-9]{8}")) share("Let’s grow side by side in AERA. My friend code is " + c.substring(0, 4) + "-" + c.substring(4) + ". Get AERA at https://cadre.website, then enter it under Leaderboard, Friends.");
    }
    /** Shares the diary (see Trace) with whoever the person picks. */
    @JavascriptInterface public void report() {
      android.content.pm.PackageInfo w = Build.VERSION.SDK_INT >= 26 ? WebView.getCurrentWebViewPackage() : null;
      share("AERA " + BuildConfig.VERSION_NAME + " (" + BuildConfig.VERSION_CODE + "), Android " + Build.VERSION.RELEASE + ", " + Build.MANUFACTURER + " " + Build.MODEL + ", WebView " + (w == null ? "?" : w.versionName) + "\n" + Trace.last(8000));
    }
    @JavascriptInterface public void log(String what) { Trace.add("e", "screen", "what", what); }
    /** on: starts counting. off: how many pictures a second reached the screen, or 0 if there were too few to tell. */
    @JavascriptInterface public int frames(boolean on) { int fps = frames.take(); runOnUiThread(() -> frames.listen(on)); return fps; }
    private void share(String text) { runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null))); }
    @JavascriptInterface public boolean canNotify() { return Reminders.allowed(MainActivity.this); }
    @JavascriptInterface public void askNotify() {
      runOnUiThread(() -> {
        if (Reminders.allowed(MainActivity.this)) tell("notify", true);
        else if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, NOTIFY);
        else tell("notify", false);
      });
    }
    /** What stands between a reminder and the person: on (allowed at all), exact (to the minute), held (the person or Android stopped AERA in the background), maker (some stop swiped-away apps). */
    @JavascriptInterface public String notifyState() {
      return "{\"on\":" + Reminders.allowed(MainActivity.this) + ",\"exact\":" + Reminders.exact(MainActivity.this) + ",\"held\":" + (Build.VERSION.SDK_INT >= 28 && getSystemService(ActivityManager.class).isBackgroundRestricted())
        + ",\"maker\":" + JSONObject.quote(Build.MANUFACTURER.toLowerCase(Locale.ROOT)) + "}";
    }
    /** Opens the page in Android's settings where that can be changed. */
    @JavascriptInterface public void notifyFix(String what) {
      Uri me = Uri.parse("package:" + getPackageName()); Intent app = new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, me); List<Intent> l = new ArrayList<>();
      if (what.equals("on") && Build.VERSION.SDK_INT >= 26) l.add(new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, getPackageName()));
      if (what.equals("exact") && Build.VERSION.SDK_INT >= 31) l.add(new Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, me));
      if (what.equals("held")) for (String[] p : Reminders.AUTOSTART) l.add(new Intent().setClassName(p[0], p[1]));
      l.add(app);
      runOnUiThread(() -> { for (Intent i : l) try { startActivity(i); return; } catch (ActivityNotFoundException | SecurityException ignored) {} });
    }
    /** Shows a notification now. It waits a moment, because Android mutes everything while a phone is still pinned to AERA. */
    @JavascriptInterface public void note(String id, String title, String text) { main.postDelayed(() -> Reminders.show(getApplicationContext(), id.equals("test") ? Reminders.NUDGE : Reminders.FOCUS, id, title, text), 900); }
    @JavascriptInterface public void plan(String json) { Reminders.plan(getApplicationContext(), json); }

    @JavascriptInterface public String veroMode() { return !BuildConfig.VERO_URL.isEmpty() ? "cloud" : store.get("vero_key").isEmpty() ? "" : "key"; }
    @JavascriptInterface public void veroForget() { store.set("vero_key", ""); }
    /** Tries a typed key, or the copied one when k is empty, and keeps it only if Groq accepts it. The screens never see a copied key. */
    @JavascriptInterface public void veroCheck(String k) {
      runOnUiThread(() -> {
        ClipData d = k.isEmpty() ? getSystemService(ClipboardManager.class).getPrimaryClip() : null;
        String key = Vero.key(d != null && d.getItemCount() > 0 ? d.getItemAt(0).coerceToText(MainActivity.this) : k);
        if (key.isEmpty()) tell("key", "none");
        else io.execute(() -> { String a = Vero.check(key); tell("key", !a.equals("ok") || store.set("vero_key", key) ? a : "down"); });
      });
    }
    @JavascriptInterface public void ask(int id, String body) {
      io.execute(() -> {
        String r;
        try { r = "{\"id\":" + id + ",\"text\":" + JSONObject.quote(Vero.ask(body, store.get("vero_key"), new String(Crypt.read(getAssets().open("html/vero-prompt.txt"), 1 << 16), StandardCharsets.UTF_8))) + "}"; }
        catch (org.json.JSONException e) { r = "{\"id\":" + id + ",\"error\":\"I got a muddled answer.\"}"; }
        catch (Exception e) { r = "{\"id\":" + id + ",\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}"; }
        tell("vero", r);
      });
    }
    @JavascriptInterface public String build() { return BuildConfig.VERSION_NAME; }
    @JavascriptInterface public boolean googleReady() { return Cloud.ready(); }
    @JavascriptInterface public void googleIn() { runOnUiThread(MainActivity.this::googleIn); }
    @JavascriptInterface public String cloudUser() { return cloud.user(); }
    @JavascriptInterface public void cloudPull(int id, double rev) { cloud(id, () -> cloud.pull((long) rev)); }
    @JavascriptInterface public void cloudPush(int id, double rev, String data) { cloud(id, () -> cloud.push((long) rev, data)); }
    @JavascriptInterface public void cloudBoard(int id, String q) { cloud("board", id, () -> cloud.board(q)); }
    @JavascriptInterface public void cloudOld(int id, double rev) { cloud(id, () -> cloud.old((long) rev)); }
    @JavascriptInterface public void cloudErase(int id) { cloud(id, () -> { cloud.erase(); forgetGoogle(); return "{\"k\":\"erased\"}"; }); }
    @JavascriptInterface public void cloudOut() { io.execute(() -> { cloud.out(); forgetGoogle(); }); }
  }

  // ---- Focus: the phone stays on AERA until the timer ends
  final Handler main = new Handler(Looper.getMainLooper()); private PowerManager.WakeLock timer;
  private final Runnable over = () -> { if (!isDestroyed()) web.evaluateJavascript("onShell('over',1)", null); };
  /** end: when the timer runs out, or 0 to stop. The phone stays awake enough to notice, even with the screen off.
   *  lock: pin the phone to AERA. Android asks the person first, and always leaves them a way out for emergencies. */
  void session(long end, boolean lock) {
    main.removeCallbacks(over); main.removeCallbacks(ear); if (timer != null && timer.isHeld()) timer.release();
    long ms = Math.min(end - System.currentTimeMillis(), 4 * 3600_000L + 60_000);
    if (ms > 0) { timer = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "aera:focus"); timer.acquire(ms + 5000); main.postDelayed(over, ms + 40); main.postDelayed(ear, 1000); } else calm = -1;
    try { if (ms > 0 && lock) { if (!held()) startLockTask(); } else if (held()) stopLockTask(); }
    catch (RuntimeException e) { Trace.add("e", "pin", "what", e.getClass().getSimpleName()); } // not in front any more, or switched off by a company
  }
  /** While the phone is locked to AERA, Android hides who is calling. So AERA lets go when it rings, and says when the call is over. The sound mode shows that without a permission. */
  private final Runnable ear = this::listen; private int calm = -1; // seconds of silence since a call, -1: there was none
  void listen() {
    int m = getSystemService(android.media.AudioManager.class).getMode();
    if (calm < 0 && m == android.media.AudioManager.MODE_RINGTONE) { calm = 0; try { if (held()) stopLockTask(); } catch (RuntimeException ignored) {} tell("call", true); }
    else if (calm >= 0) { calm = m == android.media.AudioManager.MODE_NORMAL ? calm + 1 : 0; if (calm == 2) { calm = -1; tell("call", false); } }
    main.postDelayed(ear, 1000);
  }
  boolean held() { return getSystemService(ActivityManager.class).getLockTaskModeState() != ActivityManager.LOCK_TASK_MODE_NONE; }

  interface Job { String run() throws Cloud.Trouble; }
  /** Runs one account request and reports how it went. */
  void cloud(int id, Job j) { cloud("cloud", id, j); }
  void cloud(String to, int id, Job j) {
    io.execute(() -> {
      String r;
      try { r = j.run(); } catch (Cloud.Trouble e) { r = "{\"k\":\"" + e.kind + "\"}"; }
      tell(to, "{\"id\":" + id + "," + r.substring(1));
    });
  }
  /** Lets the person choose an account again next time. */
  void forgetGoogle() {
    runOnUiThread(() -> { if (!isDestroyed()) CredentialManager.create(this).clearCredentialStateAsync(new ClearCredentialStateRequest(), null, io, new CredentialManagerCallback<Void, ClearCredentialException>() {
      @Override public void onResult(Void v) {} @Override public void onError(ClearCredentialException e) {} }); });
  }

  void googleIn() {
    if (!Cloud.ready()) return;
    byte[] n = new byte[24]; new java.security.SecureRandom().nextBytes(n); String nonce = Crypt.hex(n), sent;
    try { sent = Crypt.hex(Crypt.sha(nonce.getBytes(StandardCharsets.UTF_8))); } catch (java.security.GeneralSecurityException e) { return; }
    GetCredentialRequest q = new GetCredentialRequest.Builder().addCredentialOption(new GetSignInWithGoogleOption.Builder(BuildConfig.GOOGLE_CLIENT_ID).setNonce(sent).build()).build();
    CredentialManager.create(this).getCredentialAsync(this, q, null, io, new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
      @Override public void onResult(GetCredentialResponse r) {
        try {
          Credential c = r.getCredential();
          if (!GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType())) throw new Exception();
          GoogleIdTokenCredential g = GoogleIdTokenCredential.createFrom(c.getData());
          tell("google", "{\"k\":\"chosen\"}");
          String user = cloud.signIn(g.getIdToken(), nonce);
          tell("google", new JSONObject().put("k", "in").put("user", user).put("name", g.getDisplayName()).put("email", g.getId()).put("photo", photo(g.getProfilePictureUri())).toString());
        } catch (Cloud.Trouble e) { fail(e.kind.equals("offline") ? "AERA couldn’t get online. Check your internet and try again." : e.kind.equals("refused") ? "Google knows you, but AERA’s account service didn’t accept the sign-in. Try again in a minute." : "AERA’s account service had a problem. Try again in a minute."); }
        catch (Exception e) { fail("Google sign-in didn’t finish. Try again."); }
      }
      @Override public void onError(GetCredentialException e) { fail(googleTrouble(e)); }
      /** An empty reason means that the person closed Google's window. */
      void fail(String why) { try { tell("google", new JSONObject().put("k", "no").put("why", why).toString()); } catch (org.json.JSONException ignored) {} }
    });
  }
  /** What went wrong, in words that help. Closing Google's window is not an error, but Google also reports a wrong setup that way. */
  static String googleTrouble(GetCredentialException e) {
    String m = String.valueOf(e.getMessage());
    if (m.contains("28444") || m.contains("onsole")) return "Google doesn’t know this version of AERA yet. Its package name or SHA-1 is missing in Google Cloud. (28444)";
    if (m.contains("[16]") || m.contains("reauth")) return "Google stopped the sign-in. Check this phone’s Google account, or AERA’s setup in Google Cloud. (16)";
    if (e instanceof GetCredentialCancellationException) return "";
    if (e instanceof NoCredentialException) return "Add a Google account to this phone first, then try again.";
    if (e instanceof GetCredentialProviderConfigurationException || e instanceof GetCredentialUnsupportedException) return "Google sign-in needs Google Play services, and they’re missing or out of date on this phone.";
    return "Google sign-in didn’t work. Try again in a moment.";
  }
  /** Copies the account photo onto the phone once, so AERA never has to fetch it again. */
  static String photo(Uri u) {
    if (u == null || !"https".equals(u.getScheme()) || u.getHost() == null || !u.getHost().endsWith(".googleusercontent.com")) return "";
    try {
      HttpsURLConnection c = (HttpsURLConnection) new URL(u.toString()).openConnection(); c.setConnectTimeout(8000); c.setReadTimeout(8000);
      byte[] d = Crypt.read(c.getInputStream(), 2 << 20); Bitmap b = BitmapFactory.decodeByteArray(d, 0, d.length);
      ByteArrayOutputStream o = new ByteArrayOutputStream(); Bitmap.createScaledBitmap(b, 200, 200, true).compress(Bitmap.CompressFormat.JPEG, 80, o);
      return "data:image/jpeg;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
    } catch (Exception e) { return ""; }
  }

  @Override protected void onActivityResult(int q, int r, Intent d) {
    Uri u = r == RESULT_OK && d != null ? d.getData() : null;
    if (q == PICK && picker != null) { picker.onReceiveValue(u == null ? null : new Uri[]{u}); picker = null; }
  }
  @Override public void onRequestPermissionsResult(int q, String[] p, int[] r) { if (q == NOTIFY) tell("notify", Reminders.allowed(this)); }

  static String mime(String p) {
    return p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".webp") ? "image/webp" : p.endsWith(".woff2") ? "font/woff2" : "text/plain";
  }
  /** Colours the status bar area and the navigation bar area. */
  void paint(int a, int b) {
    top = a; bottom = b; if (web != null) web.setBackgroundColor(b);
    root.setBackground(new Drawable() {
      final Paint p = new Paint();
      @Override public void draw(Canvas c) { Rect r = getBounds(); p.setColor(a); c.drawRect(0, 0, r.width(), r.height() / 2f, p); p.setColor(b); c.drawRect(0, r.height() / 2f, r.width(), r.height(), p); }
      @Override public void setAlpha(int x) {} @Override public void setColorFilter(ColorFilter f) {} @Override public int getOpacity() { return PixelFormat.OPAQUE; }
    });
    View d = getWindow().getDecorView(); int f = d.getSystemUiVisibility() & ~(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | 16);
    if (light(a)) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
    if (light(b)) f |= 16; // SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR, API 26
    d.setSystemUiVisibility(f);
    if (Build.VERSION.SDK_INT < 30) { getWindow().setStatusBarColor(a); getWindow().setNavigationBarColor(Build.VERSION.SDK_INT >= 26 || !light(b) ? b : Color.BLACK); }
  }
  static boolean light(int c) { return Color.red(c) * 3 + Color.green(c) * 6 + Color.blue(c) > 1400; }
  /** With App lock on, the app switcher shows no preview. */
  void hideRecents() { if (Build.VERSION.SDK_INT >= 33) runOnUiThread(() -> setRecentsScreenshotEnabled(!store.pinOn())); }

  final Frames frames = new Frames();
  /** Counts the pictures that really reach the screen while the curtain moves. */
  final class Frames implements Window.OnFrameMetricsAvailableListener {
    private int n; private long first, last; private boolean on;
    @Override public synchronized void onFrameMetricsAvailable(Window w, FrameMetrics m, int lost) {
      last = Build.VERSION.SDK_INT >= 26 ? m.getMetric(FrameMetrics.VSYNC_TIMESTAMP) : System.nanoTime();
      if (n == 0) first = last;
      n += 1 + lost;
    }
    synchronized int take() { int fps = n > 12 && last > first ? (int) ((n - 1) * 1_000_000_000L / (last - first)) : 0; n = 0; return fps; }
    void listen(boolean yes) {
      if (on == yes) return;
      try { if (yes) getWindow().addOnFrameMetricsAvailableListener(this, main); else getWindow().removeOnFrameMetricsAvailableListener(this); on = yes; }
      catch (RuntimeException e) { on = false; } // a phone that can't count keeps the full curtain
    }
  }

  void back() { if (web.canGoBack()) web.goBack(); else moveTaskToBack(true); }
  @SuppressWarnings("deprecation") @Override public void onBackPressed() { back(); }
  // Follow the phone's dark mode without restarting, which would end a focus session.
  @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); getTheme().applyStyle(R.style.App, true); }
  // The screens see these as hidden/visible, which drives the 15 s focus rule and App lock.
  @Override protected void onStop() { super.onStop(); web.onPause(); }
  @Override protected void onStart() { super.onStart(); web.onResume(); }
  @Override protected void onDestroy() { main.removeCallbacks(over); main.removeCallbacks(ear); if (timer != null && timer.isHeld()) timer.release(); io.shutdown(); root.removeAllViews(); web.destroy(); super.onDestroy(); }
}
