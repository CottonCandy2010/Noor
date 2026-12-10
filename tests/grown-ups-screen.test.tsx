import { renderRouter, screen } from 'expo-router/testing-library';

describe('Grown-up screen', () => {
  test('a direct open shows the gate, not the notes', async () => {
    await renderRouter('./src/app', { initialUrl: '/grown-ups' });

    expect(await screen.findByText('Ask a grown-up')).toBeTruthy();
    expect(screen.queryByText('Notes for parents and carers')).toBeNull();
    expect(screen.queryByText('This area is only for grown-ups.')).toBeNull();
  });
});
