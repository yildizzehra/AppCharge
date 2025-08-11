#!/bin/bash
# APK Build Script

echo "APK oluşturuluyor..."

# Gradle wrapper ile APK build
cd android
chmod +x gradlew
./gradlew assembleRelease

echo "APK oluşturuldu: android/app/build/outputs/apk/release/app-release.apk"
