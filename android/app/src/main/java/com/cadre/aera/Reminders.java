package com.cadre.aera;

import android.app.*;
import android.content.*;
import android.os.Build;
import java.util.*;
import org.json.*;

/** Local notifications. The app hands over a list of times and texts; nothing is sent from a server. */
public class Reminders extends BroadcastReceiver {
  static final String NUDGE = "nudge", FOCUS = "focus";

  static synchronized void plan(Context c, String json) {
    SharedPreferences s = c.getSharedPreferences("rem", 0);
    try { json = merge(s.getString("list", "[]"), json, System.currentTimeMillis()); } catch (JSONException e) { return; }
    s.edit().putString("list", json).putString("zone", TimeZone.getDefault().getID()).apply(); arm(c);
  }
  /** AERA plans anew whenever it is closed. A reminder that is due in that very moment is still on its way and must not get lost. */
  static String merge(String old, String list, long now) throws JSONException {
    JSONArray a = new JSONArray(list), o = new JSONArray(old);
    for (int i = 0; i < o.length(); i++) { long at = o.getJSONObject(i).getLong("at"); if (at <= now && now - at < 15_000) a.put(o.getJSONObject(i)); }
    return a.toString();
  }

  /** Both kinds appear in Android's settings from the start, so each can be changed there. HIGH shows a banner, not just an icon at the top. */
  static void channels(Context c) {
    if (Build.VERSION.SDK_INT >= 26) c.getSystemService(NotificationManager.class).createNotificationChannels(Arrays.asList(
      new NotificationChannel(NUDGE, "Reminders", NotificationManager.IMPORTANCE_HIGH), new NotificationChannel(FOCUS, "Focus timer", NotificationManager.IMPORTANCE_HIGH)));
  }
  static boolean allowed(Context c) {
    NotificationManager m = c.getSystemService(NotificationManager.class);
    if (!m.areNotificationsEnabled()) return false;
    NotificationChannel n = Build.VERSION.SDK_INT >= 26 ? m.getNotificationChannel(NUDGE) : null;
    return n == null || n.getImportance() != NotificationManager.IMPORTANCE_NONE;
  }
  /** From Android 12 on, an alarm to the minute needs a permission. 12 and 13 grant it by themselves, 14 and later only when the person does. Without it, Android may take 10 minutes or longer. */
  static boolean exact(Context c) { return Build.VERSION.SDK_INT < 31 || c.getSystemService(AlarmManager.class).canScheduleExactAlarms(); }

  static void arm(Context c) {
    long next = Long.MAX_VALUE;
    try { JSONArray a = new JSONArray(c.getSharedPreferences("rem", 0).getString("list", "[]")); for (int i = 0; i < a.length(); i++) next = Math.min(next, a.getJSONObject(i).getLong("at")); } catch (JSONException ignored) {}
    AlarmManager m = c.getSystemService(AlarmManager.class);
    PendingIntent p = due(c, 1), idle = due(c, 3);
    m.cancel(p); m.cancel(idle);
    if (next == Long.MAX_VALUE) return;
    if (exact(c)) try { m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, p); return; } catch (SecurityException ignored) {} // taken away this very moment
    // The window for a phone in use, the second alarm for a sleeping one
    m.setWindow(AlarmManager.RTC_WAKEUP, next, 600_000, p); m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, idle);
  }
  private static PendingIntent due(Context c, int code) {
    return PendingIntent.getBroadcast(c, code, new Intent(c, Reminders.class).setAction("due"), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  /** Runs when a reminder is due, and after a restart, an update, a new time zone or a new permission, when Android has dropped the alarms or they no longer fit. */
  @Override public void onReceive(Context c, Intent i) { synchronized (Reminders.class) { due(c, i); } }
  private static void due(Context c, Intent i) {
    SharedPreferences s = c.getSharedPreferences("rem", 0); String act = String.valueOf(i.getAction());
    try {
      long now = System.currentTimeMillis(); JSONArray a = new JSONArray(s.getString("list", "[]")), keep = new JSONArray();
      TimeZone was = TimeZone.getTimeZone(s.getString("zone", TimeZone.getDefault().getID())), is = TimeZone.getDefault();
      for (int k = 0; k < a.length(); k++) {
        JSONObject o = a.getJSONObject(k); long at = o.getLong("at"); at += was.getOffset(at) - is.getOffset(at); o.put("at", at); // nine o'clock stays nine o'clock
        if (at > now) keep.put(o); else if (now - at < 3 * 3600_000L) show(c, NUDGE, o.optString("id"), o.optString("t"), o.optString("b")); // skip anything stale, e.g. the phone was off
      }
      s.edit().putString("list", keep.toString()).putString("zone", is.getID()).commit();
      Trace.start(c.getFilesDir()); Trace.add("e", "alarm", "what", act.substring(act.lastIndexOf('.') + 1), "left", keep.length(), "exact", exact(c) ? 1 : 0, "allowed", allowed(c) ? 1 : 0);
    } catch (JSONException ignored) {}
    arm(c);
  }

  static void show(Context c, String channel, String id, String title, String text) {
    channels(c);
    if (!allowed(c)) return;
    PendingIntent open = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, channel) : new Notification.Builder(c).setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL);
    c.getSystemService(NotificationManager.class).notify(id.hashCode(), b.setSmallIcon(R.drawable.ic_note).setColor(0xFF344E41).setContentTitle(title).setContentText(text).setStyle(new Notification.BigTextStyle().bigText(text))
      .setCategory(channel.equals(FOCUS) ? Notification.CATEGORY_ALARM : Notification.CATEGORY_REMINDER).setContentIntent(open).setAutoCancel(true).build());
  }

  /** These makers stop apps that are swiped away, which also drops their alarms, unless the person allows AERA on a page of their own. */
  static final String[][] AUTOSTART = {
    {"com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"},
    {"com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity"}, {"com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"},
    {"com.oplus.safecenter", "com.oplus.safecenter.startupapp.view.StartupAppListActivity"}, {"com.oppo.safe", "com.oppo.safe.permission.startup.StartupAppListActivity"},
    {"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"}, {"com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity"},
    {"com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"}, {"com.hihonor.systemmanager", "com.hihonor.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
    {"com.transsion.phonemanager", "com.itel.autobootmanager.activity.AutoBootMgrActivity"}, {"com.asus.mobilemanager", "com.asus.mobilemanager.autostart.AutoStartActivity"}};
}
