# Secret Wars countdown widget

An Android home screen widget that counts the days, weeks and months until Avengers: Secret Wars (17 Dec 2027). It uses a see-through liquid glass look, so your wallpaper shows through.

## Install on your Android phone

1. Open the [Releases page](../../releases) on your phone and download `app-debug.apk` from the latest release.
2. Open the downloaded file. If Android asks, allow installs from this source (your browser or file app).
3. Open **Secret Wars Countdown** once.
4. Long-press your home screen, tap **Widgets**, find **Secret Wars Countdown**, and add it. Resize it as you like.

The widget refreshes about once an hour, so the count drops to the new day within an hour of midnight.

Requires Android 8.0 or later. Android may show a "built by an unknown developer" warning, because the APK is not from the Play Store.

## Build it yourself

Open the project in Android Studio, or run `gradle assembleDebug` with JDK 17 and the Android SDK installed. The GitHub Actions workflow in `.github/workflows/build.yml` builds the APK on every push, and attaches it to a release when you push a `v*` tag.
