import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, userEvent } from '@testing-library/react-native';
import { AppState, Text, type AppStateStatus } from 'react-native';

import { makeQuestion } from '../src/parent-question';
import { PARENT_GATE_LOCK_KEY, ParentGate } from '../src/parent-gate';

jest.mock('../src/parent-question', () => {
  const actual = jest.requireActual('../src/parent-question');
  return {
    ...actual,
    makeQuestion: jest.fn(actual.makeQuestion),
  };
});

const WAIT = 'Please ask a grown-up to try again in a minute';
const questionMock = makeQuestion as jest.MockedFunction<typeof makeQuestion>;
const realMakeQuestion = jest.requireActual('../src/parent-question')
  .makeQuestion as typeof makeQuestion;

function Gate() {
  return (
    <ParentGate>
      <Text>Notes for parents and carers</Text>
    </ParentGate>
  );
}

beforeEach(() => {
  questionMock.mockReset();
  questionMock.mockImplementation(realMakeQuestion);
});

async function openGate() {
  const view = await render(<Gate />);
  await view.findByText(/Type the answer to /);
  return view;
}

describe('Parent gate', () => {
  test('three wrong tries start the wait', async () => {
    const user = userEvent.setup();
    const view = await openGate();

    for (let tryNumber = 0; tryNumber < 3; tryNumber += 1) {
      await user.press(view.getByRole('button', { name: '1' }));
      await user.press(view.getByRole('button', { name: 'Continue' }));
    }

    expect(await view.findByText(WAIT)).toBeTruthy();
    expect(view.queryByText(/Type the answer to /)).toBeNull();
    expect(view.queryByText('Notes for parents and carers')).toBeNull();

    const saved = await AsyncStorage.getItem(PARENT_GATE_LOCK_KEY);
    expect(Number(saved)).toBeGreaterThan(Date.now());
  });

  test('the wait is still there after a restart', async () => {
    const user = userEvent.setup();
    const first = await openGate();

    for (let tryNumber = 0; tryNumber < 3; tryNumber += 1) {
      await user.press(first.getByRole('button', { name: '1' }));
      await user.press(first.getByRole('button', { name: 'Continue' }));
    }
    await first.findByText(WAIT);
    await first.unmount();

    const second = await render(<Gate />);

    expect(await second.findByText(WAIT)).toBeTruthy();
    expect(second.queryByText(/Type the answer to /)).toBeNull();
    expect(second.queryByText('Notes for parents and carers')).toBeNull();
  });

  test('going to the background asks again', async () => {
    const handlers: Array<(state: AppStateStatus) => void> = [];
    const spy = jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((type, handler) => {
        if (type === 'change') {
          handlers.push(handler);
        }
        return { remove: jest.fn() };
      });

    const firstQuestion = realMakeQuestion(() => 0);
    const secondQuestion = realMakeQuestion(() => 0.99);
    questionMock.mockReset();
    questionMock
      .mockReturnValueOnce(firstQuestion)
      .mockReturnValueOnce(secondQuestion);

    const user = userEvent.setup();
    const view = await render(<Gate />);
    expect(await view.findByText(firstQuestion.words)).toBeTruthy();

    for (const digit of String(firstQuestion.answer)) {
      await user.press(view.getByRole('button', { name: digit }));
    }
    await user.press(view.getByRole('button', { name: 'Continue' }));
    expect(view.getByText('Notes for parents and carers')).toBeTruthy();

    await act(() => {
      handlers.forEach((handler) => handler('background'));
    });

    expect(view.queryByText('Notes for parents and carers')).toBeNull();
    expect(view.getByText(secondQuestion.words)).toBeTruthy();
    spy.mockRestore();
  });
});
