const FINAL_LETTERS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };

/** Splits Hebrew text into comparable words: no niqqud, quotes, punctuation or final forms. */
export function tokenize(text: string): string[] {
  return text
    .normalize('NFKD')
    .replace(/[\u0591-\u05C7]/g, '')
    .replace(/["'״׳]/g, '')
    .replace(/[ךםןףץ]/g, (letter) => FINAL_LETTERS[letter])
    .toLowerCase()
    .split(/[^\u05D0-\u05EAa-z0-9]+/)
    .filter(Boolean);
}
