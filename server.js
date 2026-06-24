const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;

http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);

  // Proxy para listas e streams
  if (parsed.pathname === '/proxy') {
    const target = parsed.query.url;
    if (!target || !target.startsWith('http')) {
      res.writeHead(400); res.end('URL inválida'); return;
    }
    res.setHeader('Access-Control-Allow-Origin', '*');
    const lib = target.startsWith('https') ? https : http;
    const request = lib.get(target, { timeout: 15000 }, r => {
      res.writeHead(r.statusCode, {
        'Content-Type': r.headers['content-type'] || 'application/octet-stream',
        'Access-Control-Allow-Origin': '*'
      });
      r.pipe(res);
    });
    request.on('error', e => { res.writeHead(500); res.end('Erro: ' + e.message); });
    request.on('timeout', () => { request.destroy(); res.writeHead(504); res.end('Timeout'); });
    return;
  }

  // Serve o player HTML
  const filePath = path.join(__dirname, 'public', 'index.html');
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(data);
  });

}).listen(PORT, () => {
  console.log('✅ IPTV Player Pro rodando na porta ' + PORT);
});
