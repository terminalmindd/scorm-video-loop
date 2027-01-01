const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');

const root = __dirname;
const host = '127.0.0.1';
const port = 8765;
const routes = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/status.json', ['status.json', 'application/json; charset=utf-8']]
]);

const server = http.createServer((request, response) => {
  const route = routes.get(new URL(request.url, `http://${host}:${port}`).pathname);
  if (!route) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end('Not found');
    return;
  }

  fs.readFile(path.join(root, route[0]), (error, contents) => {
    if (error) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end('File unavailable');
      return;
    }
    response.writeHead(200, {
      'Content-Type': route[1],
      'Content-Length': contents.length,
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      'Pragma': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    response.end(contents);
  });
});

server.listen(port, host, () => {
  const url = `http://${host}:${port}`;
  process.stdout.write(`Team Monitor ready: ${url}\nClose this window or press Ctrl+C to stop.\n`);
  execFile('cmd.exe', ['/c', 'start', '', url], { windowsHide: true }, () => {});
});

server.on('error', (error) => {
  process.stderr.write(`Team Monitor could not start: ${error.message}\n`);
  process.exitCode = 1;
});

process.on('SIGINT', () => server.close(() => process.exit(0)));
process.on('SIGTERM', () => server.close(() => process.exit(0)));
