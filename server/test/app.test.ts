import { readFileSync } from 'node:fs';
import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { createApp } from '../src/app.js';

const highJump = readFileSync(new URL('./fixtures/high-jump.html', import.meta.url), 'utf8');
const WIKI_URL = 'https://en.wikipedia.org/wiki/Women%27s_high_jump_world_record_progression';

describe('GET /api/chart', () => {
  it('returns chart data for a Wikipedia page', async () => {
    const app = createApp(async () => highJump);

    const res = await request(app).get('/api/chart').query({ url: WIKI_URL });

    expect(res.status).toBe(200);
    expect(res.body.column).toBe('Height');
    expect(res.body.values).toEqual([1.46, 1.485, 1.524, 2.09]);
  });

  it.each(['', 'not a url', 'http://en.wikipedia.org/wiki/X', 'https://evil.com/wikipedia.org'])(
    'rejects "%s" with 400',
    async (url) => {
      const res = await request(createApp(async () => highJump)).get('/api/chart').query({ url });
      expect(res.status).toBe(400);
    },
  );

  it('answers 502 when the page cannot be downloaded', async () => {
    const app = createApp(async () => {
      throw new Error('Could not load page (HTTP 404)');
    });

    const res = await request(app).get('/api/chart').query({ url: WIKI_URL });

    expect(res.status).toBe(502);
    expect(res.body.error).toMatch(/404/);
  });

  it('answers 422 when the page has no numeric table', async () => {
    const app = createApp(async () => '<html><body><p>No tables here</p></body></html>');

    const res = await request(app).get('/api/chart').query({ url: WIKI_URL });

    expect(res.status).toBe(422);
  });
});
