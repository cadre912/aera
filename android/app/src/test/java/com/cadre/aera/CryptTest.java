package com.cadre.aera;

import static org.junit.Assert.*;
import org.junit.Test;

public class CryptTest {
  @Test public void accountCopy() throws Exception {
    String j = "{\"t\":\"ü🌱" + new String(new char[5000]).replace('\0', 'a') + "\"}"; byte[] c = Crypt.cloud(j, "ann");
    assertEquals(j, Crypt.uncloud(c, "ann")); assertTrue("packed", c.length < 400);
    try { Crypt.uncloud(c, "bob"); fail("opened as someone else"); } catch (java.security.GeneralSecurityException ok) {}
    for (int i = 0; i < c.length; i++) { byte[] d = c.clone(); d[i] ^= 1; try { Crypt.uncloud(d, "ann"); fail("byte " + i); } catch (java.security.GeneralSecurityException ok) {} }
  }
  /** If this fails, android/backup.key has changed and nobody's account copy will open. */
  @Test public void oldAccountCopiesStillOpen() throws Exception { assertEquals("{\"made\":\"by 1.1.0\"}", Crypt.uncloud(java.util.Base64.getDecoder().decode("xFYKuuLdOd06AtajSPGeXHxqGWVXH6NBYFu2iM5aKXjNHFyQ3DTD/JZgWCbiqZz98UOTm1jkzuyPhooC3IiM+8tNyg=="), "ann")); }
  @Test public void accountCopiesAreSmall() throws Exception {
    StringBuilder b = new StringBuilder("{\"tasks\":["); for (int i = 0; i < 400; i++) b.append(i == 0 ? "" : ",").append("{\"t\":\"Read chapter ").append(i).append("\",\"m\":15,\"u\":\"").append(Trace.id()).append("\"}");
    int full = b.append("]}").length(), sent = Crypt.cloud(b.toString(), "u").length;
    System.out.println("compressed before it is sent: " + full + " -> " + sent + " bytes"); assertTrue(sent * 2 < full);
  }
}
