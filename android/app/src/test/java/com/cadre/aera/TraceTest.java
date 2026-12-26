package com.cadre.aera;

import static org.junit.Assert.*;
import java.io.File;
import java.nio.file.Files;
import java.util.regex.Pattern;
import org.junit.BeforeClass;
import org.junit.Test;

public class TraceTest {
  static final Pattern LINE = Pattern.compile("\\{\"t\":\"\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\dZ\"(,\"[a-z]+\":(-?\\d+|\"[^\"\\\\\\p{Cntrl}]*\"))*\\}");
  @BeforeClass public static void start() throws Exception { File d = Files.createTempDirectory("aera").toFile(); d.deleteOnExit(); Trace.start(d); }

  @Test public void everyLineIsJson() {
    Trace.add("e", "request", "id", Trace.id(), "op", "board", "status", "200", "ms", 120L);
    Trace.add("e", "screen", "what", "a \"quote\", a \\ and\na new line\u0000");
    for (String l : Trace.last(8000).split("\n")) assertTrue(l, LINE.matcher(l).matches());
    assertTrue(Trace.last(8000).contains("\"op\":\"board\",\"status\":\"200\",\"ms\":120}"));
  }
  @Test public void everyRequestHasItsOwnNumber() { assertTrue(Trace.id().matches("[0-9a-f]{12}")); assertNotEquals(Trace.id(), Trace.id()); }
  @Test public void staysSmallAndKeepsWholeLines() {
    for (int i = 0; i < 3000; i++) Trace.add("e", "request", "ms", i);
    String all = Trace.last(1 << 20); assertTrue("" + all.length(), all.length() <= Trace.MAX);
    for (String l : all.split("\n")) assertTrue(l, LINE.matcher(l).matches());
    assertTrue("the newest stay", all.trim().endsWith("\"ms\":2999}")); assertTrue(Trace.last(500).length() <= 500);
  }
  @Test public void errorsNeverQuoteTheirMessage() {
    String w = Trace.where(new IllegalStateException("Dear diary", new RuntimeException("my secret")));
    assertTrue(w, w.startsWith("java.lang.IllegalStateException < com.cadre.aera.TraceTest.")); assertFalse(w, w.contains("diary") || w.contains("secret"));
  }
}
