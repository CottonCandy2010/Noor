import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

describe('Home screen', () => {
  test('shows the name Noor', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(screen.getByText('Noor')).toBeTruthy();
    expect(screen.getByText('A calm place to learn.')).toBeTruthy();
  });

  test('shows the second screen', async () => {
    await renderRouter('./src/app', { initialUrl: '/learn' });

    expect(screen.getByText('A next step')).toBeTruthy();
  });

  test('the button opens the next screen', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    await userEvent.press(screen.getByText('See the next screen'));

    expect(screen.getByText('A next step')).toBeTruthy();
  });
});
