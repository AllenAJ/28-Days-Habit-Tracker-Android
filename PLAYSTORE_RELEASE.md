# Publish to Google Play (Expo + EAS)

Project path: `Habit tracker app for phone/habit-tracker-phone`

## 1) One-time setup

1. Create a Google Play Developer account.
2. In Play Console, create an app named **28 Days Habit Tracker**.
3. Confirm your Android package ID in `app.json`:
   - `android.package`: `com.allen.habittrackerphone`
   - Change this now if you want a different permanent package name.

## 2) Install/login tools

```bash
npm install
npm install -g eas-cli
eas login
```

## 3) Configure EAS project (first time)

```bash
eas init
```

## 4) Build Android AAB for Play Store

```bash
eas build -p android --profile production
```

Notes:
- Choose **Let Expo handle credentials** when prompted (recommended).
- This creates an `.aab` bundle required by Play Store.

## 5) Submit to Play Console

Option A (CLI submit):

```bash
eas submit -p android --profile production
```

Option B (manual upload):
- Download the `.aab` from the EAS build URL.
- In Play Console -> your app -> **Production** (or Internal testing) -> **Create release** -> upload `.aab`.

## 6) First release checklist

- App icon and feature graphic
- Privacy policy URL
- App description (short + full)
- Screenshots (phone required)
- Data safety form
- Content rating questionnaire
- Target audience + ads declaration

## 7) Future updates

- Bump `expo.version` (e.g. `1.0.1`) before releases.
- `eas.json` production has `autoIncrement: true`, so Android `versionCode` increases automatically on each production build.

