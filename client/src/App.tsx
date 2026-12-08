import { useState, type FormEvent } from 'react';
import { fetchChartData, type ChartData } from './api';
import { Chart } from './Chart';

const EXAMPLE_URL = 'https://en.wikipedia.org/wiki/Women%27s_high_jump_world_record_progression';

export default function App() {
  const [url, setUrl] = useState(EXAMPLE_URL);
  const [data, setData] = useState<ChartData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setData(null);
    try {
      setData(await fetchChartData(url));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 900, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h1>Wikipedia Table Plotter</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="url">Wikipedia URL</label>{' '}
        <input
          id="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={{ width: '70%' }}
        />{' '}
        <button type="submit" disabled={loading}>
          {loading ? 'Loading…' : 'Plot'}
        </button>
      </form>

      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}
      {data && <Chart data={data} />}
    </main>
  );
}
