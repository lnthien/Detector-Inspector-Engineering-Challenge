import express from 'express';
import { extractChartData } from './extractTable.js';
import { fetchPage as defaultFetchPage, isWikipediaUrl } from './fetchPage.js';

/**
 * Builds the Express app. fetchPage is injectable so tests can run
 * against local HTML fixtures instead of the live internet.
 */
export function createApp(fetchPage: (url: string) => Promise<string> = defaultFetchPage) {
  const app = express();

  // GET /api/chart?url=<wikipedia url>  ->  { title, column, labels, values }
  app.get('/api/chart', async (req, res) => {
    const url = String(req.query.url ?? '');

    if (!isWikipediaUrl(url)) {
      res.status(400).json({ error: 'Please provide an https://*.wikipedia.org URL' });
      return;
    }

    let html: string;
    try {
      html = await fetchPage(url);
    } catch (err) {
      res.status(502).json({ error: (err as Error).message });
      return;
    }

    try {
      res.json(extractChartData(html));
    } catch (err) {
      res.status(422).json({ error: (err as Error).message });
    }
  });

  return app;
}
