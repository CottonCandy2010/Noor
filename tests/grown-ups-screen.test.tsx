import { renderRouter, screen } from 'expo-router/testing-library';

describe('Grown-up routes', () => {
  test('a direct open of /grown-ups shows the gate, not the notes', async () => {
    await renderRouter('./src/app', { initialUrl: '/grown-ups' });

    expect(await screen.findByText('Ask a grown-up')).toBeTruthy();
    expect(screen.queryByText('Notes for parents and carers')).toBeNull();
    expect(screen.queryByText('This area is only for grown-ups.')).toBeNull();
  });

  test('a direct open of /grown-ups/settings shows the gate, not the age band', async () => {
    await renderRouter('./src/app', { initialUrl: '/grown-ups/settings' });

    expect(await screen.findByText('Ask a grown-up')).toBeTruthy();
    expect(screen.queryByText('Change the age band')).toBeNull();
  });
});
