package com.cadre.aera;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

/**
 * A short diary for support: one line of JSON for every request, error and crash. It holds no names, texts, addresses or keys,
 * and it never leaves this phone unless the person shares it with "Report a problem".
 * Every request also carries its number to the server, so one line here can be found in the server's own log.
 */
final class Trace {
  static final int MAX = 48 * 1024;
  private static File file;

  static synchronized void start(File dir) {
    if (file != null) return;
    file = new File(dir, "diary.jsonl");
    Thread.UncaughtExceptionHandler old = Thread.getDefaultUncaughtExceptionHandler();
    Thread.setDefaultUncaughtExceptionHandler((t, e) -> { add("e", "crash", "what", where(e)); if (old != null) old.uncaughtException(t, e); });
  }
  /** The kind of error and the lines of AERA's own code. Never the message, which could hold something personal. */
  static String where(Throwable e) {
    StringBuilder s = new StringBuilder(e.getClass().getName()); int n = 0;
    for (StackTraceElement x : e.getStackTrace()) { if (n++ > 5) break; s.append(" < ").append(x.getClassName()).append('.').append(x.getMethodName()).append(':').append(x.getLineNumber()); }
    return e.getCause() != null && e.getCause() != e ? s + " | " + where(e.getCause()) : s.toString();
  }
  static String id() { byte[] b = new byte[6]; new java.security.SecureRandom().nextBytes(b); return Crypt.hex(b); }

  /** add("e", "request", "ms", 120) becomes {"t":"2026-12-26T10:00:00Z","e":"request","ms":120} */
  static synchronized void add(Object... kv) {
    if (file == null) return;
    java.text.SimpleDateFormat f = new java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US); f.setTimeZone(TimeZone.getTimeZone("UTC"));
    StringBuilder s = new StringBuilder("{\"t\":\"").append(f.format(new Date())).append('"');
    for (int i = 0; i + 1 < kv.length; i += 2) { s.append(",\"").append(kv[i]).append("\":"); if (kv[i + 1] instanceof Number) s.append(kv[i + 1]); else s.append('"').append(clean(String.valueOf(kv[i + 1]))).append('"'); }
    byte[] line = s.append("}\n").toString().getBytes(StandardCharsets.UTF_8);
    try {
      if (file.length() + line.length > MAX) { String half = last(MAX / 2); try (FileOutputStream o = new FileOutputStream(file)) { o.write(half.getBytes(StandardCharsets.UTF_8)); } }
      try (FileOutputStream o = new FileOutputStream(file, true)) { o.write(line); }
    } catch (IOException ignored) {} // a full phone must not break anything else
  }
  private static String clean(String v) { v = v.replaceAll("[\\p{Cntrl}\"\\\\]", " "); return v.length() > 600 ? v.substring(0, 600) : v; }

  /** The newest whole lines that fit into max characters. */
  static synchronized String last(int max) {
    if (file == null || !file.exists()) return "";
    try {
      String s = new String(Crypt.read(new FileInputStream(file), 4 * MAX), StandardCharsets.UTF_8);
      if (s.length() <= max) return s;
      s = s.substring(s.length() - max); return s.substring(s.indexOf('\n') + 1);
    } catch (IOException e) { return ""; }
  }
}
