package com.cadre.aera;

import static org.junit.Assert.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.*;
import org.junit.*;

/** How the phone talks to the account's server, against a small server on this computer. */
public class CloudTest {
  static ServerSocket web; static volatile int status; static volatile String retry; static final List<String> seen = Collections.synchronizedList(new ArrayList<>());
  @BeforeClass public static void up() throws Exception {
    Trace.start(Files.createTempDirectory("aera").toFile()); web = new ServerSocket(0, 50, InetAddress.getByName("127.0.0.1"));
    run(() -> { while (true) { Socket s = web.accept(); run(() -> serve(s)); } });
  }
  interface Job { void go() throws Exception; }
  static void run(Job j) { Thread t = new Thread(() -> { try { j.go(); } catch (Exception closed) {} }); t.setDaemon(true); t.start(); }
  static void serve(Socket s) throws Exception {
    BufferedReader in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
    for (String l; (l = in.readLine()) != null && !l.isEmpty(); ) if (l.startsWith("X-Client-Info: ")) seen.add(l.substring(15));
    if (status == 0) Thread.sleep(6000); // takes the call, then says nothing
    s.getOutputStream().write(("HTTP/1.1 " + status + " x\r\nConnection: close\r\nContent-Length: 2\r\n" + (retry == null ? "" : "Retry-After: " + retry + "\r\n") + "\r\n[]").getBytes(StandardCharsets.UTF_8)); s.close();
  }
  @AfterClass public static void down() throws Exception { web.close(); }
  @Before public void fresh() { Cloud.base = "http://127.0.0.1:" + web.getLocalPort(); Cloud.reach = 2000; Cloud.answer = 400; Cloud.BREAK.good(); status = 200; retry = null; seen.clear(); }

  static String ask() { try { return Cloud.http("/rest/v1/saves?select=rev", "", null)[0]; } catch (Cloud.Trouble t) { return t.kind; } }

  @Test(timeout = 15_000) public void neverWaitsForever() {
    status = 0;
    for (int i = 0; i < 3; i++) { long t = System.nanoTime(); assertEquals("down", ask()); long ms = (System.nanoTime() - t) / 1_000_000; assertTrue(ms + " ms", ms >= 350 && ms < 3000); }
    long t = System.nanoTime(); assertEquals("down", ask()); assertTrue((System.nanoTime() - t) / 1_000_000 < 100); assertEquals("the fourth isn't even sent", 3, seen.size());
  }
  @Test public void restsWhenTheServerHasErrors() {
    status = 503; for (int i = 0; i < 10; i++) ask();
    assertEquals("ten tries, three requests", 3, seen.size());
  }
  @Test public void oneErrorIsNotAReasonToRest() {
    for (int i = 0; i < 8; i++) { status = i % 3 == 2 ? 200 : 500; assertEquals(String.valueOf(status), ask()); }
    assertEquals(8, seen.size());
  }
  @Test public void waitsWhenTheServerSaysSo() {
    status = 429; retry = "60"; assertEquals("429", ask()); status = 200; assertEquals("down", ask()); assertEquals(1, seen.size());
  }
  @Test public void noServerMeansOffline() throws Exception {
    int free; try (java.net.ServerSocket s = new java.net.ServerSocket(0)) { free = s.getLocalPort(); }
    Cloud.base = "http://127.0.0.1:" + free; for (int i = 0; i < 5; i++) assertEquals("offline", ask());
    fresh(); assertEquals("and works right away once it's back", "200", ask());
  }
  @Test public void everyRequestCanBeFoundOnBothSides() {
    ask(); ask(); assertEquals(2, new HashSet<>(seen).size());
    for (String h : seen) { assertTrue(h, h.matches("aera/1\\.1 [0-9a-f]{12}")); assertTrue(Trace.last(8000).contains("\"id\":\"" + h.substring(9) + "\",\"op\":\"saves\",\"status\":\"200\"")); }
  }
}
