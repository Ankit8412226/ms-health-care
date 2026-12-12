# Onco Life India – mobile app

Expo (React Native) app for Android and iOS. It uses the same backend as the
website (`../backend`, deployed at https://ms-health-care-m27k.vercel.app/api).

## Features
- Home: search, categories, popular medicines, WhatsApp help
- Product page: price/MRP, salt, uses, how to use, side effects, other brands of the same salt
- Cart with coupons, Cash on Delivery and online payment (Razorpay)
- Prescription upload (camera / gallery) and prescription picker at checkout
- My orders, order tracking, cancel with reason
- Saved addresses, sign in / sign up (password show/hide), delete account

## Run on your phone (development)
```bash
cd mobile
npm install
npx expo start
```
Scan the QR code with the **Expo Go** app (Android) or the Camera app (iPhone).

## Checks
```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
```

## Store builds (EAS)
One-time:
```bash
npx eas-cli@latest login
npx eas-cli@latest init          # links the project to your Expo account
```
Test build (installable APK for Android):
```bash
npx eas-cli@latest build --profile preview --platform android
```
Store builds and submission:
```bash
npx eas-cli@latest build --profile production --platform android   # .aab for Play Console
npx eas-cli@latest build --profile production --platform ios       # needs an Apple Developer account
npx eas-cli@latest submit --platform android
npx eas-cli@latest submit --platform ios
```
Before every new store release, bump `expo.version` and `ios.buildNumber` / `android.versionCode` in `app.json`.

## App identity
- Name: Onco Life India
- iOS bundle id / Android package: `com.oncolifeindia.app` (change in `app.json` before the first upload if the client wants another; it cannot be changed after publishing)
- Icon: `assets/images/app-icon.png` (made from the website logo; replace with a 1024×1024 original from the designer for best quality)
