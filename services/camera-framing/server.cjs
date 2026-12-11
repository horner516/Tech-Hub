'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const runtime = require(process.env.TECH_HUB_RUNTIME_API || '../../hub/runtime-api.cjs');

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/tech-hub.css', ['tech-hub.css', 'text/css']],
  ['/framing.css', ['framing.css', 'text/css']],
  ['/geometry.mjs', ['geometry.mjs', 'text/javascript']],
  ['/app.mjs', ['app.mjs', 'text/javascript']],
].map(([url, [file, type]]) => [url, { type, body: fs.readFileSync(path.join(__dirname, 'public', file)) }]));

const server = http.createServer((req, res) => {
  const asset = assets.get(req.url?.split('?', 1)[0]);
  if (!asset || !['GET', 'HEAD'].includes(req.method)) {
    return runtime.json(res, 404, { error: 'Not found' });
  }
  res.writeHead(200, {
    'Content-Type': asset.type + '; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(req.method === 'HEAD' ? undefined : asset.body);
});

runtime.listen(server);
