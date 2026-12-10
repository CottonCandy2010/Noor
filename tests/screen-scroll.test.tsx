import {
  fireEvent,
  render,
  screen,
  userEvent,
} from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { StyleSheet, Text } from 'react-native';

import { ScreenScroll } from '../src/screen-scroll';

function layout(width: number, height: number) {
  return { nativeEvent: { layout: { x: 0, y: 0, width, height } } };
}

function scrollStyle() {
  return StyleSheet.flatten(
    screen.getByTestId('screen-scroll').props.contentContainerStyle,
  );
}

describe('Screen scroll', () => {
  test('keeps a short screen centred', async () => {
    await render(
      <ScreenScroll>
        <Text>Short</Text>
      </ScreenScroll>,
    );

    await fireEvent(
      screen.getByTestId('screen-scroll-content'),
      'layout',
      layout(320, 100),
    );
    await fireEvent(
      screen.getByTestId('screen-scroll-frame'),
      'layout',
      layout(320, 400),
    );

    expect(scrollStyle().justifyContent).toBe('center');
    expect(screen.getByTestId('screen-scroll').props.scrollEnabled).toBe(false);
  });

  test('starts at the top when the content is taller than the screen', async () => {
    await render(
      <ScreenScroll>
        <Text>Tall</Text>
      </ScreenScroll>,
    );

    await fireEvent(
      screen.getByTestId('screen-scroll-content'),
      'layout',
      layout(320, 500),
    );
    await fireEvent(
      screen.getByTestId('screen-scroll-frame'),
      'layout',
      layout(320, 200),
    );

    expect(scrollStyle().justifyContent).toBe('flex-start');
    expect(screen.getByTestId('screen-scroll').props.scrollEnabled).toBe(true);
    expect(scrollStyle().minHeight).toBeUndefined();
  });

  test('counts the home-indicator space when deciding to scroll', async () => {
    await render(
      <ScreenScroll bottomInset={80}>
        <Text>Room</Text>
      </ScreenScroll>,
    );

    // 150 + 80 + 24 is taller than a 200 tall screen.
    await fireEvent(
      screen.getByTestId('screen-scroll-content'),
      'layout',
      layout(320, 150),
    );
    await fireEvent(
      screen.getByTestId('screen-scroll-frame'),
      'layout',
      layout(320, 200),
    );

    expect(scrollStyle().justifyContent).toBe('flex-start');
    expect(screen.getByTestId('screen-scroll').props.scrollEnabled).toBe(true);
  });
});

describe('Every starter screen can scroll', () => {
  test('the home screen scrolls', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(screen.getByTestId('screen-scroll')).toBeTruthy();
    expect(screen.getByText('Noor')).toBeTruthy();
  });

  test('the learn screen scrolls', async () => {
    await renderRouter('./src/app', { initialUrl: '/learn' });

    expect(screen.getByTestId('screen-scroll')).toBeTruthy();
    expect(screen.getByText('A next step')).toBeTruthy();
  });

  test('the grown-up gate scrolls', async () => {
    await renderRouter('./src/app', { initialUrl: '/grown-ups' });

    expect(screen.getByTestId('screen-scroll')).toBeTruthy();
    expect(screen.getByText('Ask a grown-up')).toBeTruthy();
  });

  test('the notes scroll after the gate opens', async () => {
    await renderRouter('./src/app', { initialUrl: '/grown-ups' });

    await fireEvent.changeText(screen.getByLabelText('Answer'), '84');
    await userEvent.press(screen.getByText('Continue'));

    expect(screen.getByText('Notes for parents and carers')).toBeTruthy();
    expect(screen.getByTestId('screen-scroll')).toBeTruthy();
  });
});
