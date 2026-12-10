import { getConfig } from '@expo/config';
import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

// Jest does not load the Expo plugin result on its own.
// Feed it the same resolved config the app uses, so /_sitemap is really off.
jest.mock('expo-constants', () => {
  const actual = jest.requireActual('expo-constants');
  const { getConfig: readConfig } = require('@expo/config') as typeof import('@expo/config');
  const { exp } = readConfig(process.cwd(), {
    skipSDKVersionRequirement: true,
  });
  const base = actual.default ?? actual;

  return {
    ...actual,
    __esModule: true,
    default: {
      ...base,
      expoConfig: exp,
      manifest: exp,
    },
  };
});

describe('Not found screen', () => {
  test('an unknown route shows a kind message and Home goes home', async () => {
    await renderRouter('./src/app', { initialUrl: '/does-not-exist' });

    expect(screen.getByText('This page is not here.')).toBeTruthy();
    expect(screen.getByText('That is all right. You can go home.')).toBeTruthy();
    expect(screen.queryByText('Unmatched Route')).toBeNull();
    expect(screen.queryByText('Sitemap')).toBeNull();
    expect(screen.queryByText('Go back')).toBeNull();

    await userEvent.press(screen.getByRole('button', { name: 'Home' }));

    expect(screen.getByText('Noor')).toBeTruthy();
    expect(screen.getByText('A calm place to learn.')).toBeTruthy();
  });

  test('the sitemap address does not show the sitemap', async () => {
    await renderRouter('./src/app', { initialUrl: '/_sitemap' });

    expect(screen.queryByText('Sitemap')).toBeNull();
    expect(screen.queryByText('System Information')).toBeNull();
    expect(screen.queryByText('index.tsx')).toBeNull();
    expect(screen.getByText('This page is not here.')).toBeTruthy();
  });

  test('the Expo Router plugin turns the sitemap off', () => {
    const { exp } = getConfig(process.cwd(), {
      skipSDKVersionRequirement: true,
    });

    expect(exp.extra?.router?.sitemap).toBe(false);
  });
});
