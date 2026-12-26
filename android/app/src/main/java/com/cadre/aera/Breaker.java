package com.cadre.aera;

/** Stops asking a service that is down. After three failures in a row it waits half a minute, then twice as long each time, up to ten minutes. One good answer resets it. */
final class Breaker {
  private int fails; private long until;
  synchronized boolean open(long now) { return now < until; }
  synchronized void good() { fails = 0; until = 0; }
  synchronized void bad(long now) { if (++fails >= 3) until = now + Math.min(600_000, 30_000L << Math.min(5, fails - 3)); }
  /** The service itself said how long to wait. */
  synchronized void pause(long now, long ms) { until = Math.max(until, now + Math.min(600_000, ms)); }
}
