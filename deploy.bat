@echo off
cd /d "%~dp0"

echo === Build web ===
call ionic build || goto :error

echo === Sync Capacitor ===
call npx cap sync android || goto :error

echo === Build APK ===
cd android
call gradlew.bat assembleDebug || goto :error
cd ..

echo === Install sur le telephone ===
"C:\Users\Tendry\AppData\Local\Android\Sdk\platform-tools\adb.exe" install -r "%~dp0android\app\build\outputs\apk\debug\app-debug.apk" || goto :error

echo === Termine ===
exit /b 0

:error
echo *** ERREUR : le deploiement a echoue ***
cd /d "%~dp0"
exit /b 1
