# Generate Debug APK Steps

## Steps:
1. [✅] Run `npm run cap:sync` - Build web assets and sync to Android. (Complete)
2. [✅] Run `cd android; .\gradlew.bat assembleDebug` - Good (build-tools re-downloaded, 25% progress)

3. [✅] Verify `android/app/build/outputs/apk/debug/app-debug.apk` exists. APK ready!

4. [ ] Install: `adb install android/app/build/outputs/apk/debug/app-debug.apk` (USB debugging on).

**Goal: Generate debug APK for testing on Android device.**
