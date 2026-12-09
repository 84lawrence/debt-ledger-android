package com.lawrence.debtledger;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (i != null && Intent.ACTION_BOOT_COMPLETED.equals(i.getAction())) {
            String json = c.getSharedPreferences("rem", Context.MODE_PRIVATE).getString("list", "[]");
            Reminders.schedule(c, json, true);
        }
    }
}
