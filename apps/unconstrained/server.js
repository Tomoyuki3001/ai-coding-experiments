const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '../..');
const publicRoot = path.join(__dirname, 'public');
const port = Number(process.env.PORT) || 3000;
const appPath = '/apps/unconstrained/';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

const server = http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end('Bad Request');
    return;
  }

  if (pathname === '/') {
    response.writeHead(302, { Location: appPath }).end();
    return;
  }

  const inApp = pathname.startsWith(appPath);
  const root = inApp ? publicRoot : repoRoot;
  const filePath = inApp
    ? path.resolve(publicRoot, pathname.slice(appPath.length) || 'index.html')
    : path.resolve(repoRoot, `.${pathname}`);
  if (!filePath.startsWith(root + path.sep)) {
    response.writeHead(403).end('Forbidden');
    return;
  }

  let target = filePath;
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, 'index.html');
  }

  fs.readFile(target, (error, content) => {
    if (error) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not Found');
      return;
    }
    response.writeHead(200, {
      'Content-Type': mimeTypes[path.extname(target)] || 'application/octet-stream',
    });
    response.end(content);
  });
});

server.listen(port, () => {
  console.log(`つくりから引く魚へん漢字: http://localhost:${port}${appPath}`);
});
