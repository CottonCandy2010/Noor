import {
  LEFT_MAX,
  LEFT_MIN,
  RIGHT_MAX,
  RIGHT_MIN,
  makeQuestion,
  numberToWords,
} from '../src/parent-question';

describe('Parent question', () => {
  test('uses words, and the numbers stay in range', () => {
    for (let i = 0; i < 30; i += 1) {
      const question = makeQuestion();

      expect(question.left).toBeGreaterThanOrEqual(LEFT_MIN);
      expect(question.left).toBeLessThanOrEqual(LEFT_MAX);
      expect(question.right).toBeGreaterThanOrEqual(RIGHT_MIN);
      expect(question.right).toBeLessThanOrEqual(RIGHT_MAX);
      expect(question.words).toBe(
        `Type the answer to ${numberToWords(question.left)} times ${numberToWords(question.right)}`,
      );
      expect(question.words).not.toMatch(/\d/);
      expect(question.answer).toBe(question.left * question.right);
    }
  });

  test('makes a new question each time', () => {
    const first = makeQuestion(() => 0);
    const second = makeQuestion(() => 0.99);

    expect(first.left).toBe(13);
    expect(first.right).toBe(6);
    expect(first.words).toBe('Type the answer to thirteen times six');
    expect(second.left).toBe(49);
    expect(second.right).toBe(9);
    expect(second.words).toBe('Type the answer to forty-nine times nine');
    expect(first.words).not.toBe(second.words);
  });
});
