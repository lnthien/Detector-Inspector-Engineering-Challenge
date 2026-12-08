import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import App from './App';

// Canvas drawing doesn't exist in jsdom, so replace the chart with a stub
// that just shows what it was asked to plot.
vi.mock('./Chart', () => ({
  Chart: ({ data }: { data: { column: string; values: number[] } }) => (
    <div data-testid="chart">
      {data.column}: {data.values.join(', ')}
    </div>
  ),
}));

function mockFetch(status: number, body: unknown) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: status < 400, json: async () => body }));
}

describe('App', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('given a valid page, when the user clicks Plot, then the chart is shown', async () => {
    mockFetch(200, { title: 'T', column: 'Height', labels: ['a', 'b'], values: [1.46, 2.09] });
    render(<App />);

    await userEvent.click(screen.getByRole('button', { name: 'Plot' }));

    expect(await screen.findByTestId('chart')).toHaveTextContent('Height: 1.46, 2.09');
  });

  it('given a page without numbers, when the user clicks Plot, then the error is shown', async () => {
    mockFetch(422, { error: 'No table with a numeric column was found on this page' });
    render(<App />);

    await userEvent.click(screen.getByRole('button', { name: 'Plot' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/No table with a numeric column/);
  });
});
