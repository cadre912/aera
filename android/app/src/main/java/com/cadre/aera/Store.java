package com.cadre.aera;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.*;
import android.util.Base64;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import javax.crypto.*;
import javax.crypto.spec.*;

/** Encrypted storage. A random data key encrypts the files, and the phone's Keystore protects that key, so copied files can't be read elsewhere. */
final class Store implements Cloud.Box {
  private final File dir; private final SharedPreferences prefs; private SecretKey key;
  Store(Context c) { dir = c.getFilesDir(); prefs = c.getSharedPreferences("sec", 0); }

  static SecretKey hw(String alias, boolean mac) throws Exception {
    KeyStore k = KeyStore.getInstance("AndroidKeyStore"); k.load(null);
    SecretKey s = (SecretKey) k.getKey(alias, null);
    if (s != null) return s;
    KeyGenerator g = KeyGenerator.getInstance(mac ? "HmacSHA256" : "AES", "AndroidKeyStore");
    g.init(mac ? new KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_SIGN).build()
      : new KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT).setBlockModes("GCM").setEncryptionPaddings("NoPadding").setKeySize(256).build());
    return g.generateKey();
  }

  private SecretKey key() throws Exception {
    if (key != null) return key;
    String w = prefs.getString("dk", null); byte[] raw;
    if (w != null) raw = Crypt.open(hw("aera_wrap", false), Base64.decode(w, 0), null);
    else {
      raw = new byte[32]; new SecureRandom().nextBytes(raw);
      if (!prefs.edit().putString("dk", Base64.encodeToString(Crypt.seal(hw("aera_wrap", false), raw, null), 0)).commit()) throw new IOException("key not saved");
    }
    return key = new SecretKeySpec(raw, "AES");
  }

  static String plain(String name) { return name.replaceAll("[^a-z_]", ""); }
  private File file(String name) { return new File(dir, plain(name) + ".aes"); }

  @Override public synchronized String get(String name) {
    File f = file(name);
    if (!f.exists()) return "";
    try { return new String(Crypt.open(key(), Crypt.read(new FileInputStream(f), 32 << 20), name.getBytes()), StandardCharsets.UTF_8); }
    // Never overwrite something unreadable: set it aside.
    catch (Exception e) { f.renameTo(new File(dir, f.getName() + ".bad" + System.currentTimeMillis())); return ""; }
  }

  @Override public synchronized boolean set(String name, String value) {
    File f = file(name), t = new File(dir, f.getName() + ".tmp");
    if (value.isEmpty()) return !f.exists() || f.delete();
    try {
      byte[] d = Crypt.seal(key(), value.getBytes(StandardCharsets.UTF_8), name.getBytes());
      try (FileOutputStream o = new FileOutputStream(t)) { o.write(d); o.getFD().sync(); }
      return t.renameTo(f);
    } catch (Exception e) { t.delete(); return false; }
  }

  // ---- App lock: the PIN is checked with a key that can't leave this phone, and wrong tries survive a restart.
  private String mac(String pin) throws Exception {
    Mac m = Mac.getInstance("HmacSHA256"); m.init(hw("aera_pin", true));
    return Base64.encodeToString(m.doFinal(("pin:" + pin).getBytes()), Base64.NO_WRAP);
  }
  boolean pinOn() { return prefs.contains("pin"); }
  boolean pinSet(String pin) {
    if (!pin.matches("\\d{4}")) return false;
    try { return prefs.edit().putString("pin", mac(pin)).remove("tries").remove("until").commit(); } catch (Exception e) { return false; }
  }
  /** Takes over the SHA-256 hash that earlier versions kept, until the next correct entry upgrades it. */
  void pinImport(String sha) { if (!pinOn() && sha.matches("[0-9a-f]{64}")) prefs.edit().putString("pin", "sha:" + sha).commit(); }
  void pinClear() { prefs.edit().remove("pin").remove("tries").remove("until").commit(); }
  int pinWait() { long l = prefs.getLong("until", 0) - System.currentTimeMillis(); return l <= 0 ? 0 : (int) Math.min(900, l / 1000 + 1); }
  boolean pinTry(String pin) {
    if (pinWait() > 0) return false;
    String p = prefs.getString("pin", "");
    try {
      boolean ok = p.startsWith("sha:") ? Crypt.hex(Crypt.sha(("aera:" + pin).getBytes())).equals(p.substring(4)) : MessageDigest.isEqual(p.getBytes(), mac(pin).getBytes());
      if (ok) { if (p.startsWith("sha:")) pinSet(pin); prefs.edit().remove("tries").remove("until").commit(); return true; }
    } catch (Exception e) { return false; }
    int n = prefs.getInt("tries", 0) + 1; SharedPreferences.Editor e = prefs.edit().putInt("tries", n);
    if (n % 5 == 0) e.putLong("until", System.currentTimeMillis() + Math.min(900, 30L << Math.min(5, n / 5 - 1)) * 1000); // 30 s, then longer each time
    e.commit(); return false;
  }
}
