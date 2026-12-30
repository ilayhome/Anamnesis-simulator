# Previewing on an Android phone

No computer is needed. Claude runs the commands from the cloud session.

## Installable APK

Builds: <https://expo.dev/accounts/ilayhome/projects/anamnesis-simulator/builds>

1. Open the latest finished build on the phone and tap **Install**.
2. Allow installation from the browser if Android asks, then open the app.

Claude starts a build with `eas build -p android --profile preview`. The Expo token is stored as a
network secret in the cloud environment, never in this repository. The free plan has a monthly quota,
and build downloads expire.

Expo Update is configured on the `preview` channel, so most code changes should not need a new APK.
This has not been tried yet. Native changes and Expo SDK upgrades always need a new APK.

## Limits of the cloud environment

- It has no Android device. Screens are checked in a browser at phone size, which does not prove
  native RTL, keyboard or font behaviour.
- iOS has not been tested. Installing on an iPhone normally needs a paid Apple developer account.
