import express from 'express';
import { loadConfig } from '@cocpit/config';
import { createNodeHandler } from '@cocpit/core';

const app = express();
const port = Number(process.env.PORT ?? 3000);

const config = await loadConfig();
if (!config) {
  console.error('No cocpit.config found');
  process.exit(1);
}
const engine = createNodeHandler(config);

app.use(async (req, res) => {
  const url = `http://${req.headers.host ?? 'localhost'}${req.url}`;
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (typeof v === 'string') headers.set(k, v);
  }
  const request = new Request(url, {
    method: req.method,
    headers,
    body:
      req.method === 'GET' || req.method === 'HEAD'
        ? null
        : (req as unknown as BodyInit),
    // @ts-expect-error duplex required for streaming bodies
    duplex: 'half',
  });

  const response = await engine.fetch(request);
  res.writeHead(response.status, Object.fromEntries(response.headers.entries()));
  if (response.body) {
    const reader = response.body.getReader();
    const pump = async (): Promise<void> => {
      const { done, value } = await reader.read();
      if (done) return res.end();
      res.write(Buffer.from(value));
      return pump();
    };
    await pump();
  } else {
    res.end();
  }
});

app.listen(port, () => {
  console.log(`cocpit listening on http://localhost:${port}`);
});
