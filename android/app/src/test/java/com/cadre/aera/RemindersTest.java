package com.cadre.aera;

import static org.junit.Assert.*;
import org.junit.Test;

public class RemindersTest {
  private static final long NOW = 1_800_000_000_000L;
  private static String at(String id, long at) { return "{\"id\":\"" + id + "\",\"at\":" + at + "}"; }

  @Test public void oneThatIsDueRightNowStays() throws Exception {
    String l = Reminders.merge("[" + at("day", NOW - 400) + "," + at("next", NOW + 9000) + "]", "[" + at("new", NOW + 5000) + "]", NOW);
    assertTrue(l.contains("\"day\"")); assertTrue(l.contains("\"new\"")); assertFalse(l.contains("\"next\""));
  }
  /** A nudge that Android brings late is dropped if the person has used AERA since. */
  @Test public void anOldOneDoesNot() throws Exception { assertEquals("[]", Reminders.merge("[" + at("streak", NOW - 300_000) + "]", "[]", NOW)); }
  @Test public void turnedOffMeansOff() throws Exception { assertEquals("[]", Reminders.merge("[" + at("day", NOW + 60_000) + "]", "[]", NOW)); }
}
