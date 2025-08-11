@echo off
echo APK olusturuluyor...

cd android
gradlew assembleRelease

echo APK olusturuldu: android\app\build\outputs\apk\release\app-release.apk
pause
