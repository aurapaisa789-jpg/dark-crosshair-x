#!/usr/bin/env bash
set -euo pipefail
APP=android/app/src/main; mkdir -p "$APP/java/com/darkdemonx/app"; cp android-overlay-template/app/src/main/java/com/darkdemonx/app/*.java "$APP/java/com/darkdemonx/app/"
python3 - <<'PY'
from pathlib import Path
p=Path('android/app/src/main/AndroidManifest.xml');s=p.read_text()
if 'SYSTEM_ALERT_WINDOW' not in s:s=s.replace('<application','<uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />\n    <application',1)
if 'DdxOverlayService' not in s:s=s.replace('</application>','<service android:name="com.darkdemonx.app.DdxOverlayService" android:exported="false" />\n    </application>')
p.write_text(s)
a=Path('android/app/src/main/java/com/darkdemonx/app/MainActivity.java');t=a.read_text()
if 'DdxOverlayPlugin' not in t:
 t=t.replace('import com.getcapacitor.BridgeActivity;','import com.getcapacitor.BridgeActivity;\nimport com.darkdemonx.app.DdxOverlayPlugin;\nimport android.os.Bundle;')
 idx=t.rfind('}')
 method='\n    @Override\n    public void onCreate(Bundle savedInstanceState) {\n        registerPlugin(DdxOverlayPlugin.class);\n        super.onCreate(savedInstanceState);\n    }\n'
 t=t[:idx]+method+t[idx:]
 a.write_text(t)
PY
