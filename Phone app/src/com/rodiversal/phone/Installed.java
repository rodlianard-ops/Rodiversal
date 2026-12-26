package com.rodiversal.phone;

import android.content.*;
import android.content.pm.PackageInstaller;
import android.widget.Toast;

/** Android's answer about an update. Only this app and Android can reach it. */
public class Installed extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (ask != null) try { c.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return; } catch (RuntimeException e) { /* told below */ }
        } else if (s == PackageInstaller.STATUS_SUCCESS || s == PackageInstaller.STATUS_FAILURE_ABORTED) return;
        Toast.makeText(c, s == PackageInstaller.STATUS_FAILURE_STORAGE ? "There is not enough space on this phone for the update." : "The update could not be installed. Your app still works as before.", Toast.LENGTH_LONG).show();
    }
}
