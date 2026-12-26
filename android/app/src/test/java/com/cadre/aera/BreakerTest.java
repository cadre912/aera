package com.cadre.aera;

import static org.junit.Assert.*;
import org.junit.Test;

public class BreakerTest {
  @Test public void restsAfterThreeFailures() {
    Breaker b = new Breaker();
    b.bad(0); b.bad(0); assertFalse("two failures can happen", b.open(1));
    b.bad(0); assertTrue("three in a row: rest", b.open(29_999)); assertFalse("then one more try", b.open(30_000));
  }
  @Test public void restsLongerEachTimeUpToTenMinutes() {
    Breaker b = new Breaker(); long[] rest = {30_000, 60_000, 120_000, 240_000, 480_000, 600_000, 600_000};
    b.bad(0); b.bad(0);
    for (long r : rest) { b.bad(0); assertTrue(b.open(r - 1)); assertFalse(b.open(r)); }
    for (int i = 0; i < 100; i++) b.bad(0);
    assertFalse("never more than ten minutes", b.open(600_000));
  }
  @Test public void oneGoodAnswerIsEnough() {
    Breaker b = new Breaker(); for (int i = 0; i < 9; i++) b.bad(0);
    b.good(); assertFalse(b.open(1)); b.bad(1); b.bad(1); assertFalse("and the count starts again", b.open(2));
  }
  @Test public void waitsAsLongAsTheServiceAsks() {
    Breaker b = new Breaker(); b.pause(1000, 60_000); assertTrue(b.open(60_999)); assertFalse(b.open(61_000));
    b.pause(0, 99_999_999); assertFalse("within reason", b.open(600_000));
  }
}
