/** Same shape the server returns from GET /api/chart. */
export interface ChartData {
  title: string;
  column: string;
  labels: string[];
  values: number[];
}

/** Asks the server to scan the page; throws with the server's message on failure. */
export async function fetchChartData(url: string): Promise<ChartData> {
  const response = await fetch(`/api/chart?url=${encodeURIComponent(url)}`);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error ?? 'Something went wrong');
  return body as ChartData;
}
