package com.cadre.aera;

import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.regex.*;
import javax.net.ssl.HttpsURLConnection;
import org.json.*;

/** Vero's online side. Uses CADRE's server when the build has one, otherwise the user's own free Groq key. */
final class Vero {
  static final String GROQ = "https://api.groq.com/openai/v1/";
  /** Best first. Groq counts the free allowance per model, so the second one takes over when the first is used up. */
  static final String[] MODELS = {"openai/gpt-oss-120b", "openai/gpt-oss-20b"};
  private static final Pattern KEY = Pattern.compile("gsk_[A-Za-z0-9]{20,200}");

  /** Finds a Groq key in copied or typed text. Returns "" if there is none. */
  static String key(CharSequence s) { Matcher m = KEY.matcher(s == null ? "" : s); return m.find() ? m.group() : ""; }

  /** Tries a key by asking for the list of models, which sends no user data and uses none of the free allowance. */
  static String check(String key) {
    HttpsURLConnection c = null;
    try {
      c = open(GROQ + "models", key); c.setReadTimeout(15000);
      int s = c.getResponseCode();
      return s == 200 || s == 429 ? "ok" : s == 401 ? "bad" : s == 403 ? "blocked" : "down";
    } catch (IOException e) { return "offline"; }
    finally { if (c != null) c.disconnect(); }
  }

  /** Returns Vero's JSON answer. Throws with a message that is fit to show. */
  static String ask(String body, String key, String prompt) throws Exception {
    JSONObject in = new JSONObject(body);
    if (!BuildConfig.VERO_URL.isEmpty()) { String[] r = post(BuildConfig.VERO_URL, "", in); if (r[0].equals("200")) return r[1]; throw trouble(r[0]); }
    JSONArray m = new JSONArray().put(msg("system", prompt)).put(msg("system", "The user's AERA data, for reference only:\n" + in.optString("context")));
    JSONArray h = in.getJSONArray("messages"); for (int i = 0; i < h.length(); i++) m.put(h.get(i));
    JSONObject out = new JSONObject().put("messages", m).put("reasoning_effort", "low").put("max_completion_tokens", 1200).put("response_format", new JSONObject().put("type", "json_object"));
    String[] r = {"", ""}; String wait = null;
    for (String model : MODELS) {
      r = post(GROQ + "chat/completions", key, out.put("model", model));
      if (r[0].equals("200")) return new JSONObject(r[1]).getJSONArray("choices").getJSONObject(0).getJSONObject("message").getString("content");
      if (r[0].equals("401") || r[0].equals("403")) break; // the other model would say the same
      if (r[0].equals("429")) wait = sooner(wait, r[1]);
    }
    throw wait == null ? trouble(r[0]) : new Exception(limit(wait));
  }

  /** Groq says how many seconds to wait: a few for the limit per minute, thousands for the limit per day. */
  static String limit(String seconds) { return secs(seconds) <= 90 ? "The free online AI needs a minute to catch up." : "Today’s free online limit is used up."; }
  private static String sooner(String a, String b) { return a == null || secs(b) < secs(a) ? b : a; }
  private static double secs(String s) { try { return Double.parseDouble(s); } catch (NumberFormatException e) { return 3600; } }

  private static Exception trouble(String status) {
    switch (status) {
      case "401": return new Exception("Groq no longer accepts your AI key. Remove it in Profile and connect a new one.");
      case "403": return new Exception("Groq doesn’t work on this connection.");
      case "429": return new Exception("The free online AI is busy right now.");
      default: return new Exception("The AI service had a problem.");
    }
  }
  private static final Breaker BREAK = new Breaker();
  /** Returns the status with the answer (200), or with the seconds to wait (429). */
  private static String[] post(String url, String key, JSONObject body) throws Exception {
    long t = System.currentTimeMillis(); String how = "offline"; HttpsURLConnection c = null;
    if (BREAK.open(t)) throw trouble("503");
    try {
      c = open(url, key); c.setReadTimeout(25000); c.setDoOutput(true); c.setRequestProperty("Content-Type", "application/json");
      try (OutputStream o = c.getOutputStream()) { o.write(body.toString().getBytes(StandardCharsets.UTF_8)); }
      int s = c.getResponseCode(); how = String.valueOf(s); if (s >= 500) BREAK.bad(System.currentTimeMillis()); else BREAK.good();
      return new String[]{how, s == 200 ? new String(Crypt.read(c.getInputStream(), 1 << 20), StandardCharsets.UTF_8) : String.valueOf(c.getHeaderField("retry-after"))};
    } catch (IOException e) { throw new Exception("I couldn’t get online."); }
    finally { if (c != null) c.disconnect(); Trace.add("e", "request", "op", "ai", "status", how, "ms", System.currentTimeMillis() - t); }
  }
  private static HttpsURLConnection open(String url, String key) throws IOException {
    HttpsURLConnection c = (HttpsURLConnection) new URL(url).openConnection();
    c.setConnectTimeout(12000); c.setInstanceFollowRedirects(false);
    c.setRequestProperty("User-Agent", "AERA/1.1"); // Android's own would name the phone model
    if (!key.isEmpty()) c.setRequestProperty("Authorization", "Bearer " + key);
    return c;
  }
  private static JSONObject msg(String role, String text) throws JSONException { return new JSONObject().put("role", role).put("content", text); }
}
