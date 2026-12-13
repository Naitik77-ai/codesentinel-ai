import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeSource, scanDirectory } from './scanner.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../public');

function sendJson(res, status, payload) {
  const raw = Buffer.from(JSON.stringify(payload), 'utf8');
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': raw.length
  });
  res.end(raw);
}

export function startServer(port = 8020) {
  const server = http.createServer((req, res) => {
    if (req.method === 'GET' && (req.url === '/' || req.url.startsWith('/?'))) {
      const html = fs.readFileSync(path.join(publicDir, 'index.html'));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': html.length });
      res.end(html);
      return;
    }

    if (req.method === 'POST' && req.url === '/api/analyze') {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        try {
          const parsed = JSON.parse(body || '{}');
          if (parsed.path) {
            sendJson(res, 200, scanDirectory(parsed.path));
            return;
          }
          const code = String(parsed.code || '');
          const result = analyzeSource(parsed.filename || 'snippet.js', code);
          const penalty = result.findings.reduce((a, f) => a + (f.severity === 'high' ? 18 : f.severity === 'medium' ? 8 : 3), 0);
          sendJson(res, 200, {
            scannedFiles: 1,
            healthScore: Math.max(0, 100 - penalty),
            summary: {
              high: result.findings.filter((f) => f.severity === 'high').length,
              medium: result.findings.filter((f) => f.severity === 'medium').length,
              low: result.findings.filter((f) => f.severity === 'low').length
            },
            findings: result.findings,
            files: [{ file: result.file, lines: result.lines, complexity: result.complexity }]
          });
        } catch (err) {
          sendJson(res, 400, { error: err.message });
        }
      });
      return;
    }

    sendJson(res, 404, { error: 'Not found' });
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`CodeSentinel AI Dashboard running at http://127.0.0.1:${port}`);
  });
  return server;
}
