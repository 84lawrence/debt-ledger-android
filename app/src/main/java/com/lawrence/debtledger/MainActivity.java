package com.lawrence.debtledger;

import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.pdf.PdfDocument;
import android.hardware.biometrics.BiometricPrompt;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.FileProvider;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;

public class MainActivity extends Activity {
    private static final int PICK = 1;
    private static final int SAVE = 2;
    private static final String[] SCRIPTS = {"backup.js", "invoice2.js"};
    private WebView web;
    private ValueCallback<Uri[]> chooserCb;
    private String pendingData;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.parseColor("#0f766e"));
        getWindow().setNavigationBarColor(Color.WHITE);
        View dv = getWindow().getDecorView();
        int f = dv.getSystemUiVisibility();
        f &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        if (Build.VERSION.SDK_INT >= 26) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        dv.setSystemUiVisibility(f);

        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 7);
        }

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (chooserCb != null) chooserCb.onReceiveValue(null);
                chooserCb = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try {
                    startActivityForResult(Intent.createChooser(i, "اختر ملف النسخة"), PICK);
                } catch (Exception e) {
                    chooserCb = null;
                    return false;
                }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                for (String name : SCRIPTS) {
                    try {
                        InputStream is = getAssets().open(name);
                        ByteArrayOutputStream bo = new ByteArrayOutputStream();
                        byte[] buf = new byte[4096];
                        int n;
                        while ((n = is.read(buf)) > 0) bo.write(buf, 0, n);
                        is.close();
                        view.evaluateJavascript(bo.toString("UTF-8"), null);
                    } catch (Exception e) {
                        // script unavailable
                    }
                }
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == PICK && chooserCb != null) {
            Uri[] r = null;
            if (res == RESULT_OK && data != null && data.getData() != null) {
                r = new Uri[]{data.getData()};
            }
            chooserCb.onReceiveValue(r);
            chooserCb = null;
        } else if (req == SAVE) {
            if (res == RESULT_OK && data != null && data.getData() != null && pendingData != null) {
                try {
                    OutputStream os = getContentResolver().openOutputStream(data.getData(), "wt");
                    os.write(pendingData.getBytes(StandardCharsets.UTF_8));
                    os.close();
                    Toast.makeText(this, "تم حفظ النسخة", Toast.LENGTH_SHORT).show();
                } catch (Exception e) {
                    Toast.makeText(this, "تعذّر الحفظ", Toast.LENGTH_SHORT).show();
                }
            }
            pendingData = null;
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.__back?window.__back():false)", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (!"true".equals(v)) MainActivity.this.finish();
            }
        });
    }

    private void shareUri(Uri u, String type, String title) {
        Intent send = new Intent(Intent.ACTION_SEND);
        send.setType(type);
        send.putExtra(Intent.EXTRA_STREAM, u);
        send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        startActivity(Intent.createChooser(send, title));
    }

    private void toastUi(final String t) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Toast.makeText(MainActivity.this, t, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void jsBio(boolean ok) {
        web.evaluateJavascript("window.__bioResult&&window.__bioResult(" + ok + ")", null);
    }

    @android.annotation.TargetApi(28)
    private void startBio() {
        if (Build.VERSION.SDK_INT < 28) {
            jsBio(false);
            return;
        }
        try {
            BiometricPrompt p = new BiometricPrompt.Builder(this)
                    .setTitle("فتح التطبيق")
                    .setNegativeButton("إلغاء", getMainExecutor(), new DialogInterface.OnClickListener() {
                        @Override
                        public void onClick(DialogInterface d, int w) {
                            jsBio(false);
                        }
                    })
                    .build();
            p.authenticate(new CancellationSignal(), getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                @Override
                public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) {
                    jsBio(true);
                }

                @Override
                public void onAuthenticationError(int c, CharSequence m) {
                    jsBio(false);
                }
            });
        } catch (Exception e) {
            jsBio(false);
        }
    }

    private class Bridge {
        @JavascriptInterface
        public void setReminders(String json) {
            Reminders.apply(MainActivity.this, json);
        }

        @JavascriptInterface
        public boolean bioAvailable() {
            return Build.VERSION.SDK_INT >= 28
                    && getPackageManager().hasSystemFeature(PackageManager.FEATURE_FINGERPRINT);
        }

        @JavascriptInterface
        public void bioAuth() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    startBio();
                }
            });
        }

        @JavascriptInterface
        public void notifyLow(String title, String body) {
            try {
                String ch = "low_stock";
                if (Build.VERSION.SDK_INT >= 26) {
                    NotificationChannel c = new NotificationChannel(ch, "تنبيهات المخزون", NotificationManager.IMPORTANCE_HIGH);
                    getSystemService(NotificationManager.class).createNotificationChannel(c);
                }
                Intent oi = new Intent(MainActivity.this, MainActivity.class);
                oi.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                PendingIntent pi = PendingIntent.getActivity(MainActivity.this, 0, oi,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                String first = body.contains("\n") ? body.substring(0, body.indexOf('\n')) + " …" : body;
                Notification n = new NotificationCompat.Builder(MainActivity.this, ch)
                        .setSmallIcon(R.drawable.ic_notify)
                        .setContentTitle(title)
                        .setContentText(first)
                        .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                        .setPriority(NotificationCompat.PRIORITY_HIGH)
                        .setContentIntent(pi)
                        .setAutoCancel(true)
                        .build();
                NotificationManagerCompat.from(MainActivity.this).notify(1001, n);
            } catch (SecurityException e) {
                // notification permission not granted
            } catch (Exception e) {
                // ignore
            }
        }

        @JavascriptInterface
        public void shareFile(String name, String data) {
            try {
                File dir = new File(getCacheDir(), "backup");
                dir.mkdirs();
                String safe = name.replaceAll("[^A-Za-z0-9._-]", "_");
                File f = new File(dir, safe);
                FileOutputStream fo = new FileOutputStream(f);
                fo.write(data.getBytes(StandardCharsets.UTF_8));
                fo.close();
                final Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fileprovider", f);
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        shareUri(u, "application/json", "مشاركة النسخة");
                    }
                });
            } catch (Exception e) {
                // ignore
            }
        }

        @JavascriptInterface
        public void shareInvoicePdf(String name, String pages) {
            try {
                PdfDocument doc = new PdfDocument();
                String[] ps = pages.split("\\|");
                Paint paint = new Paint(Paint.FILTER_BITMAP_FLAG);
                for (int i = 0; i < ps.length; i++) {
                    byte[] b = Base64.decode(ps[i], Base64.DEFAULT);
                    Bitmap bm = BitmapFactory.decodeByteArray(b, 0, b.length);
                    PdfDocument.PageInfo pi = new PdfDocument.PageInfo.Builder(595, 842, i + 1).create();
                    PdfDocument.Page pg = doc.startPage(pi);
                    pg.getCanvas().drawBitmap(bm, null, new Rect(0, 0, 595, 842), paint);
                    doc.finishPage(pg);
                    bm.recycle();
                }
                File dir = new File(getCacheDir(), "backup");
                dir.mkdirs();
                String safe = name.replaceAll("[\\\\/:*?\"<>|]", "_");
                File f = new File(dir, safe);
                FileOutputStream fo = new FileOutputStream(f);
                doc.writeTo(fo);
                fo.close();
                doc.close();
                final Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fileprovider", f);
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        shareUri(u, "application/pdf", "مشاركة الملف");
                    }
                });
            } catch (Exception e) {
                toastUi("تعذّر إنشاء الملف");
            }
        }

        @JavascriptInterface
        public void shareImages(String name, String pages) {
            try {
                String[] ps = pages.split("\\|");
                File dir = new File(getCacheDir(), "backup");
                dir.mkdirs();
                String base = name.replaceAll("[\\\\/:*?\"<>|]", "_");
                final ArrayList<Uri> uris = new ArrayList<Uri>();
                for (int i = 0; i < ps.length; i++) {
                    byte[] b = Base64.decode(ps[i], Base64.DEFAULT);
                    File f = new File(dir, base + (ps.length > 1 ? "-" + (i + 1) : "") + ".jpg");
                    FileOutputStream fo = new FileOutputStream(f);
                    fo.write(b);
                    fo.close();
                    uris.add(FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fileprovider", f));
                }
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        Intent s;
                        if (uris.size() == 1) {
                            s = new Intent(Intent.ACTION_SEND);
                            s.putExtra(Intent.EXTRA_STREAM, uris.get(0));
                        } else {
                            s = new Intent(Intent.ACTION_SEND_MULTIPLE);
                            s.putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris);
                        }
                        s.setType("image/jpeg");
                        s.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivity(Intent.createChooser(s, "مشاركة الصورة"));
                    }
                });
            } catch (Exception e) {
                toastUi("تعذّر إنشاء الصورة");
            }
        }

        @JavascriptInterface
        public void saveFile(final String name, String data) {
            pendingData = data;
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("application/json");
                    i.putExtra(Intent.EXTRA_TITLE, name);
                    startActivityForResult(i, SAVE);
                }
            });
        }
    }
}
