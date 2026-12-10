const ONES = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
] as const;

const TENS = ['', '', 'twenty', 'thirty', 'forty'] as const;

export const LEFT_MIN = 13;
export const LEFT_MAX = 49;
export const RIGHT_MIN = 6;
export const RIGHT_MAX = 9;

export type ParentQuestion = {
  left: number;
  right: number;
  words: string;
  answer: number;
};

/** Turns 13 to 49 into words such as "twenty-three". No digits. */
export function numberToWords(value: number): string {
  if (value < 20) {
    return ONES[value] ?? '';
  }
  const tens = Math.floor(value / 10);
  const ones = value % 10;
  const tensWord = TENS[tens] ?? '';
  if (ones === 0) {
    return tensWord;
  }
  return `${tensWord}-${ONES[ones]}`;
}

/**
 * A new sum each time: a number from 13 to 49, times a number from 6 to 9.
 * The words never contain digits.
 */
export function makeQuestion(
  random: () => number = Math.random,
): ParentQuestion {
  const left = LEFT_MIN + Math.floor(random() * (LEFT_MAX - LEFT_MIN + 1));
  const right = RIGHT_MIN + Math.floor(random() * (RIGHT_MAX - RIGHT_MIN + 1));
  const words = `Type the answer to ${numberToWords(left)} times ${numberToWords(right)}`;
  return { left, right, words, answer: left * right };
}
