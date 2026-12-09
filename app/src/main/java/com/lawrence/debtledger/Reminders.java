package com.lawrence.debtledger;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

final class Reminders {
    private Reminders() {}

    static void apply(Context c, String json) {
        SharedPreferences sp = c.getSharedPreferences("rem", Context.MODE_PRIVATE);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        try {
            JSONArray old = new JSONArray(sp.getString("list", "[]"));
            for (int i = 0; i < old.length(); i++) {
                am.cancel(pi(c, old.getJSONObject(i).getString("id"), "", ""));
            }
        } catch (Exception e) {
            // ignore
        }
        sp.edit().putString("list", json).apply();
        schedule(c, json, false);
    }

    static void schedule(Context c, String json, boolean boot) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            JSONArray a = new JSONArray(json);
            long now = System.currentTimeMillis();
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                long at = o.getLong("at");
                if (at < now) {
                    if (!boot || now - at > 86400000L) continue;
                    at = now + 15000L;
                }
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at,
                        pi(c, o.getString("id"), o.getString("t"), o.getString("b")));
            }
        } catch (Exception e) {
            // ignore
        }
    }

    static PendingIntent pi(Context c, String id, String t, String b) {
        Intent i = new Intent(c, ReminderReceiver.class);
        i.putExtra("t", t);
        i.putExtra("b", b);
        i.putExtra("id", id.hashCode());
        return PendingIntent.getBroadcast(c, id.hashCode(), i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
