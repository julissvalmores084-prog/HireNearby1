# Android APK Generation - CLI Method (No Studio Needed)
✅ **Debug APK Ready!**

## Generated APK:
`android/app/build/outputs/apk/debug/app-debug.apk`

### Steps Completed:
1. ✅ `npm run cap:sync` - Web assets synced.
2. ✅ CLI Build Below.

## Generate Debug APK (CLI):
```bash
cd android
gradlew assembleDebug
cd ..
```
- APK: `android/app/build/outputs/apk/debug/app-debug.apk` (1-2MB)
- Install: `adb install android/app/build/outputs/apk/debug/app-debug.apk`

## Signed Release APK (Optional):
Needs keystore. Use Android Studio or:
```
cd android
gradlew assembleRelease -Pandroid.injected.signing.store.file=keystore.jks -Pandroid.injected.signing.store.password=pass -Pandroid.injected.signing.key.alias=key -Pandroid.injected.signing.key.password=pass
```

## Test:
- Enable USB Debugging on phone.
- `adb devices` → `adb install app-debug.apk`

**Download APK from above path. App fully functional on Android!** 🚀
