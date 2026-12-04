@echo off
REM Deploiement Windows : build web, sync Capacitor, APK, installation sur le telephone
REM (version Linux/Mac : deploy.sh)
setlocal
cd /d "%~dp0"

REM Capacitor 8 demande Java 21 (le JAVA_HOME de Windows est en Java 17)
set "JAVA_HOME=%USERPROFILE%\.jdks\jbr-21.0.11"

echo === Build web ===
call npm run build || goto :error

echo === Sync Capacitor ===
call npx cap sync android || goto :error

echo === Build APK ===
cd android
call gradlew.bat assembleDebug || goto :error
cd ..

set "APK=%~dp0android\app\build\outputs\apk\debug\app-debug.apk"
if not exist "%APK%" (
  echo APK introuvable : %APK%
  goto :error
)

REM adb : dans le PATH, sinon dans le SDK Android par defaut
set "ADB=adb"
where adb >nul 2>nul || set "ADB=%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe"

echo === Installation sur le telephone ===
"%ADB%" install -r "%APK%" || goto :error

echo === Termine ===
exit /b 0

:error
echo.
echo *** Erreur pendant le deploiement ***
exit /b 1
