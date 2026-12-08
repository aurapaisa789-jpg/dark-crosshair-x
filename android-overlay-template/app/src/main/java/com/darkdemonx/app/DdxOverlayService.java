package com.darkdemonx.app;

import android.app.Service;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Build;
import android.content.Intent;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.os.IBinder;
import android.view.*;
import android.widget.*;

public class DdxOverlayService extends Service {

    WindowManager wm;
    View bubble, panel, cross;
    WindowManager.LayoutParams bl, pl, cl;

    int color = Color.CYAN;
    int size = 24;
    String design = "plus";

    int dp(float v) {
        return (int) (v * getResources().getDisplayMetrics().density + .5f);
    }

    int parse(String s) {
        try {
            return Color.parseColor(s);
        } catch (Exception e) {
            return Color.CYAN;
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();

        wm = (WindowManager) getSystemService(WINDOW_SERVICE);

        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm =
                    (NotificationManager) getSystemService(NOTIFICATION_SERVICE);

            nm.createNotificationChannel(
                    new NotificationChannel(
                            "ddx_overlay",
                            "DARK DEMON X overlay",
                            NotificationManager.IMPORTANCE_LOW
                    )
            );

            Notification n = new Notification.Builder(this, "ddx_overlay")
                    .setContentTitle("DARK DEMON X HUD active")
                    .setContentText("Tap the DX bubble to open controls")
                    .setSmallIcon(android.R.drawable.ic_menu_view)
                    .build();

            startForeground(42, n);
        }
    }

    @Override
    public int onStartCommand(Intent i, int f, int id) {

        if (i != null && "HIDE".equals(i.getAction())) {
            removeAll();
            stopSelf();
            return 2;
        }

        if (i != null) {
            color = parse(i.getStringExtra("color"));
            size = i.getIntExtra("size", 24);
            design = i.getStringExtra("design");
        }

        removeAll();
        addCross();
        addBubble();

        return START_STICKY;
    }

    TextView tv(String s, int z, int c) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(z);
        t.setTextColor(c);
        t.setGravity(Gravity.CENTER);
        return t;
    }

    GradientDrawable bg(int c) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(0xee10182b);
        d.setCornerRadius(dp(13));
        d.setStroke(dp(1), c);
        return d;
    }

    // FIXED: Correct five-argument constructor
    WindowManager.LayoutParams lp(int w, int h, int g) {

        WindowManager.LayoutParams params =
                new WindowManager.LayoutParams(
                        w,
                        h,
                        WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                                | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                        PixelFormat.TRANSLUCENT
                );

        // Set gravity separately
        params.gravity = g;

        return params;
    }

    void addCross() {

        cross = new View(this) {
            Paint p = new Paint(3);

            @Override
            protected void onDraw(Canvas c) {

                float m = getWidth() / 2f;
                float r = dp(Math.max(8, Math.min(size, 64)) / 2f);

                p.setColor(color);
                p.setStrokeWidth(dp(2));
                p.setStyle(Paint.Style.STROKE);

                if ("dot".equals(design)) {
                    p.setStyle(Paint.Style.FILL);
                    c.drawCircle(m, m, dp(3), p);
                } else {
                    c.drawLine(m, m-r, m, m-r/3, p);
                    c.drawLine(m, m+r/3, m, m+r, p);
                    c.drawLine(m-r, m, m-r/3, m, p);
                    c.drawLine(m+r/3, m, m+r, m, p);
                }
            }
        };

        int d = dp(Math.max(48, size * 2));

        cl = lp(d, d, Gravity.CENTER);
        wm.addView(cross, cl);

        cross.setOnTouchListener(new View.OnTouchListener() {

            float x, y;
            int ox, oy;

            @Override
            public boolean onTouch(View v, MotionEvent e) {

                if (e.getAction() == MotionEvent.ACTION_DOWN) {
                    x = e.getRawX();
                    y = e.getRawY();
                    ox = cl.x;
                    oy = cl.y;
                    return true;
                }

                if (e.getAction() == MotionEvent.ACTION_MOVE) {
                    cl.x = ox + (int) (e.getRawX() - x);
                    cl.y = oy + (int) (e.getRawY() - y);
                    wm.updateViewLayout(cross, cl);
                    return true;
                }

                return true;
            }
        });
    }

    void addBubble() {

        TextView b = tv("DX", 13, Color.WHITE);
        b.setTypeface(null, 1);
        b.setBackground(bg(0xff22d3ee));

        bubble = b;

        bl = lp(dp(52), dp(48), Gravity.TOP | Gravity.END);
        bl.x = dp(14);
        bl.y = dp(180);

        wm.addView(bubble, bl);

        b.setOnClickListener(v -> {
            if (panel == null) {
                addPanel();
            } else {
                wm.removeView(panel);
                panel = null;
            }
        });
    }

    void addPanel() {

        LinearLayout box = new LinearLayout(this);
        box.setOrientation(1);
        box.setPadding(dp(10), dp(8), dp(10), dp(8));
        box.setBackground(bg(0xffa78bfa));

        box.addView(tv("DARK DEMON X • HUD", 13, Color.WHITE));
        box.addView(tv("M CROSSHAIR • TRAINING HUD", 10, 0xff9eeaf5));

        Button h = new Button(this);
        h.setText("HIDE PANEL");

        h.setOnClickListener(v -> {
            wm.removeView(panel);
            panel = null;
        });

        box.addView(h);

        Button x = new Button(this);
        x.setText("CLOSE OVERLAY");

        x.setOnClickListener(v -> {
            removeAll();
            stopSelf();
        });

        box.addView(x);

        panel = box;

        pl = lp(dp(230), WindowManager.LayoutParams.WRAP_CONTENT,
                Gravity.TOP | Gravity.END);

        pl.x = dp(12);
        pl.y = dp(240);

        wm.addView(panel, pl);
    }

    void removeAll() {

        try {
            if (panel != null) wm.removeView(panel);
        } catch (Exception e) {}

        try {
            if (bubble != null) wm.removeView(bubble);
        } catch (Exception e) {}

        try {
            if (cross != null) wm.removeView(cross);
        } catch (Exception e) {}

        panel = bubble = cross = null;
    }

    @Override
    public void onDestroy() {
        removeAll();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }
          }

