import { Share } from 'react-native';

/** Opens the system share sheet, where the player chooses the app or copies the text. */
export function shareText(message: string) {
  // Rejected when the player closes the sheet, or in a browser without sharing.
  Share.share({ message }).catch(() => undefined);
}
