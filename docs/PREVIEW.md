# Previewing on an Android phone

No computer is needed. Claude runs the commands from the cloud session.

## Installable APK (planned method)

1. Owner: create a free account at <https://expo.dev/signup>.
2. Owner: create an access token at <https://expo.dev/settings/access-tokens>. Enter it only in the
   secure form Claude opens. Never put it in the chat or in this repository.
3. Claude: configure Expo Build and start an Android `preview` build, which produces an APK.
4. Owner: open the build link on the phone, tap **Install**, and allow installation from the browser.

Later code changes can be delivered with Expo Update, without reinstalling, once it is configured.
Native changes and Expo SDK upgrades need a new APK.

This has not been set up yet: it needs the owner's account. The free plan has a monthly quota.

## Limits of the cloud environment

- It has no Android device. Screens are checked in a browser at phone size, which does not prove
  native RTL, keyboard or font behaviour.
- iOS has not been tested. Installing on an iPhone normally needs a paid Apple developer account.
