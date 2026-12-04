#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo "=== Build web ==="
npm run build

echo "=== Sync Capacitor ==="
npx cap sync android

echo "=== Build APK ==="
chmod +x android/gradlew
./android/gradlew -p android assembleDebug

APK_PATH="$PWD/android/app/build/outputs/apk/debug/app-debug.apk"
if [[ ! -f "$APK_PATH" ]]; then
  echo "APK introuvable: $APK_PATH" >&2
  exit 1
fi

ADB_BIN="${ADB:-}"
if [[ -z "$ADB_BIN" ]]; then
  if command -v adb >/dev/null 2>&1; then
    ADB_BIN="$(command -v adb)"
  elif [[ -n "${ANDROID_HOME:-}" && -x "$ANDROID_HOME/platform-tools/adb" ]]; then
    ADB_BIN="$ANDROID_HOME/platform-tools/adb"
  elif [[ -n "${ANDROID_SDK_ROOT:-}" && -x "$ANDROID_SDK_ROOT/platform-tools/adb" ]]; then
    ADB_BIN="$ANDROID_SDK_ROOT/platform-tools/adb"
  elif [[ -x "$HOME/Android/Sdk/platform-tools/adb" ]]; then
    ADB_BIN="$HOME/Android/Sdk/platform-tools/adb"
  else
    echo "adb introuvable. L'APK est genere: $APK_PATH"
    echo "Pour installer: installe platform-tools (adb) puis relance ./deploy.sh, ou lance manuellement:"
    echo "  adb install -r \"$APK_PATH\""
    echo "Ou definis ADB=/chemin/vers/adb ./deploy.sh"
    exit 0
  fi
fi

echo "=== Install sur le telephone ==="
"$ADB_BIN" install -r "$APK_PATH"

echo "=== Termine ==="
