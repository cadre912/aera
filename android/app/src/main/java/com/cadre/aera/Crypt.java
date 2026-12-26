package com.cadre.aera;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.Arrays;
import javax.crypto.*;
import javax.crypto.spec.*;

/** AES-256-GCM: changing a single byte makes the data unreadable. */
final class Crypt {
  static byte[] seal(SecretKey k, byte[] d, byte[] aad) throws GeneralSecurityException {
    Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE, k);
    if (aad != null) c.updateAAD(aad);
    byte[] x = c.doFinal(d), iv = c.getIV(), o = Arrays.copyOf(iv, 12 + x.length);
    System.arraycopy(x, 0, o, 12, x.length); return o;
  }
  static byte[] open(SecretKey k, byte[] d, byte[] aad) throws GeneralSecurityException {
    if (d.length < 28) throw new AEADBadTagException();
    Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.DECRYPT_MODE, k, new GCMParameterSpec(128, d, 0, 12));
    if (aad != null) c.updateAAD(aad);
    return c.doFinal(d, 12, d.length - 12);
  }
  /** The copy in the person's account: packed, sealed with a key of its own, and tied to that account, so it can't be opened as anyone else's. */
  static byte[] cloud(String json, String user) throws GeneralSecurityException, IOException {
    ByteArrayOutputStream b = new ByteArrayOutputStream();
    try (OutputStream z = new java.util.zip.GZIPOutputStream(b)) { z.write(json.getBytes(StandardCharsets.UTF_8)); }
    return seal(cloudKey(), b.toByteArray(), ("cloud1:" + user).getBytes(StandardCharsets.UTF_8));
  }
  static String uncloud(byte[] d, String user) throws GeneralSecurityException, IOException {
    return new String(read(new java.util.zip.GZIPInputStream(new ByteArrayInputStream(open(cloudKey(), d, ("cloud1:" + user).getBytes(StandardCharsets.UTF_8)))), 16 << 20), StandardCharsets.UTF_8);
  }
  /**
   * An account copy must open on a new phone, so this key is the same in every copy of AERA. It keeps others from reading
   * or changing the copy, but not CADRE or an expert who takes the app apart.
   * It comes from android/backup.key, which is private and never goes into git.
   */
  private static SecretKey cloudKey() throws GeneralSecurityException {
    byte[] k = Arrays.copyOf(BuildConfig.BACKUP_KEY, BuildConfig.BACKUP_KEY.length + 5); System.arraycopy("cloud".getBytes(StandardCharsets.US_ASCII), 0, k, k.length - 5, 5);
    return new SecretKeySpec(sha(k), "AES");
  }
  static byte[] sha(byte[] d) throws GeneralSecurityException { return MessageDigest.getInstance("SHA-256").digest(d); }
  static String hex(byte[] d) { StringBuilder s = new StringBuilder(); for (byte b : d) s.append(String.format("%02x", b)); return s.toString(); }
  static byte[] read(InputStream in, int max) throws IOException {
    try (InputStream i = in) {
      ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n;
      while ((n = i.read(b)) > 0) { o.write(b, 0, n); if (o.size() > max) throw new IOException("too big"); }
      return o.toByteArray();
    }
  }
}
