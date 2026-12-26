package com.cadre.aera;

import android.util.Base64;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import org.json.*;

/**
 * The person's AERA account: signs in with Google's proof and keeps one encrypted copy of the data with Supabase.
 * The screens decide what to save and how two phones are combined (app/cloud.js). This class only seals, sends and fetches.
 */
final class Cloud {
  /** The part of Store that is needed here. */
  interface Box { String get(String name); boolean set(String name, String value); }
  /** kind: offline, down (the service had a problem), refused (it didn't accept the sign-in), sealed (the copy can't be opened), big (too much to save), gone (signed out or deleted elsewhere). */
  static final class Trouble extends Exception { final String kind; Trouble(String k) { super(k); kind = k; } }

  static final String SESSION = "cloud_session"; // the screens can't read this one
  private final Box box; private String access = ""; private long until;
  Cloud(Box b) { box = b; }

  static boolean ready() { return !BuildConfig.CLOUD_URL.isEmpty() && !BuildConfig.GOOGLE_CLIENT_ID.isEmpty(); }
  /** The account's ID, or "" when nobody is signed in. */
  String user() { try { return new JSONObject(box.get(SESSION)).getString("u"); } catch (JSONException e) { return ""; } }

  /** Swaps Google's proof for an AERA session. The nonce ties the proof to this one sign-in. */
  synchronized String signIn(String googleToken, String nonce) throws Trouble {
    String[] r = http("/auth/v1/token?grant_type=id_token", "", json("provider", "google", "id_token", googleToken, "nonce", nonce));
    if (!r[0].equals("200")) throw new Trouble(r[0].startsWith("4") && !r[0].equals("429") ? "refused" : "down");
    keep(r[1]); return user();
  }

  /** {"k":"same"} if nothing is newer than rev, else {"k":"row","rev":n,"data":"..."}. With rev -1, "same" means that the account has no copy yet. */
  synchronized String pull(long rev) throws Trouble {
    try {
      JSONArray a = new JSONArray(ask("/rest/v1/saves?select=rev,data&rev=neq." + rev, null));
      if (a.length() == 0) return "{\"k\":\"same\"}";
      JSONObject o = a.getJSONObject(0);
      return new JSONObject().put("k", "row").put("rev", o.getLong("rev")).put("data", Crypt.uncloud(Base64.decode(o.getString("data"), Base64.NO_WRAP), user())).toString();
    } catch (java.security.GeneralSecurityException | IOException | IllegalArgumentException e) { throw new Trouble("sealed"); }
    catch (JSONException e) { throw new Trouble("down"); }
  }

  /** {"k":"saved","rev":n}, or {"k":"clash"} if another phone saved after rev. */
  synchronized String push(long rev, String data) throws Trouble {
    try {
      String r = ask("/rest/v1/rpc/push_save", json("base", rev, "body", Base64.encodeToString(Crypt.cloud(data, user()), Base64.NO_WRAP))).trim();
      return r.equals("null") ? "{\"k\":\"clash\"}" : "{\"k\":\"saved\",\"rev\":" + Long.parseLong(r) + "}";
    } catch (java.security.GeneralSecurityException | IOException | NumberFormatException e) { throw new Trouble("down"); }
  }

  /** One leaderboard request. The rules are in the database (supabase/migrations). */
  synchronized String board(String q) throws Trouble {
    try { return new JSONObject().put("k", "board").put("d", new JSONObject(ask("/rest/v1/rpc/board", json("q", new JSONObject(q))))).toString(); }
    catch (JSONException e) { throw new Trouble("down"); }
  }

  /** Older versions of the copy, one for each of the last days on which something changed: {"k":"old","list":[{"rev":n,"at":seconds}]}. With a rev its content: {"k":"old","data":"..."}, empty if it's no longer kept. */
  synchronized String old(long rev) throws Trouble {
    try {
      String r = ask("/rest/v1/rpc/old_saves", rev < 0 ? "{}" : json("which", rev)).trim(); JSONObject o = new JSONObject().put("k", "old");
      if (rev < 0) return o.put("list", new JSONArray(r)).toString();
      return o.put("data", r.equals("null") ? "" : Crypt.uncloud(Base64.decode(new JSONArray("[" + r + "]").getString(0), Base64.NO_WRAP), user())).toString();
    } catch (java.security.GeneralSecurityException | IOException | IllegalArgumentException e) { throw new Trouble("sealed"); }
    catch (JSONException e) { throw new Trouble("down"); }
  }

  /** Signs out on this phone at once, then tells the server if it can be reached. The copy stays in the account. */
  void out() {
    String old, a;
    synchronized (this) { try { old = new JSONObject(box.get(SESSION)).getString("r"); } catch (JSONException e) { return; } a = until > System.currentTimeMillis() ? access : ""; forget(); }
    try {
      if (a.isEmpty()) a = new JSONObject(http("/auth/v1/token?grant_type=refresh_token", "", json("refresh_token", old))[1]).optString("access_token");
      if (!a.isEmpty()) http("/auth/v1/logout?scope=local", a, "{}");
    } catch (Trouble | JSONException ignored) {}
  }
  /** Deletes the account and its copy. */
  synchronized void erase() throws Trouble { ask("/rest/v1/rpc/delete_me", "{}"); forget(); }

  private void forget() { access = ""; until = 0; box.set(SESSION, ""); }
  private void keep(String s) throws Trouble {
    try {
      JSONObject o = new JSONObject(s);
      if (!box.set(SESSION, json("r", o.getString("refresh_token"), "u", o.getJSONObject("user").getString("id")))) throw new Trouble("down");
      access = o.getString("access_token"); until = System.currentTimeMillis() + (o.getLong("expires_in") - 60) * 1000;
    } catch (JSONException e) { throw new Trouble("down"); }
  }
  /** Passes last an hour. After that the saved session gets a new one. */
  private String access(boolean fresh) throws Trouble {
    long left = until - System.currentTimeMillis();
    if (!fresh && left > 0 && left < 3600_000) return access;
    String old; try { old = new JSONObject(box.get(SESSION)).getString("r"); } catch (JSONException e) { throw new Trouble("gone"); }
    String[] r = http("/auth/v1/token?grant_type=refresh_token", "", json("refresh_token", old));
    if (r[0].equals("200")) { keep(r[1]); return access; }
    // Sign out only if the server says that this session is over, never because of an outage
    if (r[0].startsWith("4") && r[1].matches("(?s).*\"error_code\"\\s*:\\s*\"(refresh_token|session|user)_.*")) { forget(); throw new Trouble("gone"); }
    throw new Trouble("down");
  }
  /** A request in the person's name. */
  private String ask(String path, String body) throws Trouble {
    String[] r = http(path, access(false), body);
    if (r[0].equals("401")) r = http(path, access(true), body);
    if (r[0].startsWith("2")) return r[1];
    if (r[1].contains("\"23503\"")) { forget(); throw new Trouble("gone"); } // the account was deleted on another phone
    throw new Trouble(r[1].contains("\"23514\"") || r[0].equals("413") ? "big" : "down");
  }
  static final Breaker BREAK = new Breaker();
  /** GET, or POST if there is a body. Returns the status and the answer. */
  /** Where the account lives, and how long to wait in ms: for a connection, then for an answer. The unit tests change both. */
  static String base = BuildConfig.CLOUD_URL; static int reach = 12000, answer = 20000;
  static String[] http(String path, String bearer, String body) throws Trouble {
    long t = System.currentTimeMillis(); String id = Trace.id(), how = "offline"; boolean up = false; HttpURLConnection c = null;
    if (BREAK.open(t)) throw new Trouble("down"); // the service is having a hard time, so it gets a rest
    try {
      c = (HttpURLConnection) new URL(base + path).openConnection();
      c.setConnectTimeout(reach); c.setReadTimeout(answer); c.setInstanceFollowRedirects(false); c.setUseCaches(false);
      c.setRequestProperty("User-Agent", "AERA/1.1"); // Android's own would name the phone model
      c.setRequestProperty("apikey", BuildConfig.CLOUD_KEY);
      if (!bearer.isEmpty()) c.setRequestProperty("Authorization", "Bearer " + bearer);
      c.setRequestProperty("X-Client-Info", "aera/1.1 " + id); // appears in the server's log, so a line there and one in Trace can be matched
      if (body != null) { c.setDoOutput(true); c.setRequestProperty("Content-Type", "application/json"); }
      c.connect(); up = true;
      if (body != null) {
        try (OutputStream o = c.getOutputStream()) { o.write(body.getBytes(StandardCharsets.UTF_8)); }
      }
      int s = c.getResponseCode(); how = String.valueOf(s);
      if (s == 429) BREAK.pause(System.currentTimeMillis(), c.getHeaderFieldInt("Retry-After", 60) * 1000L); else if (s >= 500) BREAK.bad(System.currentTimeMillis()); else BREAK.good();
      InputStream in = s < 400 ? c.getInputStream() : c.getErrorStream();
      return new String[]{String.valueOf(s), in == null ? "" : new String(Crypt.read(in, 8 << 20), StandardCharsets.UTF_8)};
    } catch (java.net.SocketTimeoutException e) { how = "timeout"; if (up) BREAK.bad(System.currentTimeMillis()); throw new Trouble(up ? "down" : "offline"); }
    catch (IOException e) { throw new Trouble("offline"); }
    finally { if (c != null) c.disconnect(); Trace.add("e", "request", "id", id, "op", path.replaceAll("\\?.*", "").replaceAll(".*/", ""), "status", how, "ms", System.currentTimeMillis() - t); }
  }
  private static String json(Object... kv) {
    try { JSONObject o = new JSONObject(); for (int i = 0; i < kv.length; i += 2) o.put((String) kv[i], kv[i + 1]); return o.toString(); }
    catch (JSONException e) { throw new IllegalArgumentException(e); }
  }
}
