import { Command } from 'commander';
import { loadConfig } from '@cocpit/config';
import { createEngine } from '@cocpit/core';

export const devCommand = new Command('dev')
  .description('Run the Cocpit engine locally')
  .option('-p, --port <port>', 'Port to listen on', '3000')
  .action(async (opts: { port: string }) => {
    const config = await loadConfig();
    if (!config) {
      console.error('No cocpit config found. Run `cocpit init` first.');
      process.exit(1);
    }

    const engine = createEngine(config, { adapter: 'node' });
    const port = Number(opts.port);

    const { createServer } = await import('node:http');
    createServer(async (req, res) => {
      const url = `http://${req.headers.host ?? 'localhost'}${req.url ?? '/'}`;
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (typeof v === 'string') headers.set(k, v);
      }
      const body = req.method === 'GET' || req.method === 'HEAD' ? null : req;
      const request = new Request(url, {
        method: req.method,
        headers,
        body: body as unknown as BodyInit,
        // @ts-expect-error duplex required for streaming bodies
        duplex: 'half',
      });

      const response = await engine.fetch(request);
      res.writeHead(response.status, Object.fromEntries(response.headers.entries()));
      if (response.body) {
        const reader = response.body.getReader();
        const pump = async (): Promise<void> => {
          const { done, value } = await reader.read();
          if (done) {
            res.end();
            return;
          }
          res.write(Buffer.from(value));
          return pump();
        };
        await pump();
      } else {
        res.end();
      }
    }).listen(port, () => {
      console.log(`cocpit dev server listening on http://localhost:${port}`);
    });
  });
