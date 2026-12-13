import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer } from '../src/server.mjs';

test('CodeSentinel HTTP server serves UI and analyzes submitted snippets', async () => {
  const server = startServer(0);
  await new Promise((r) => server.once('listening', r));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const htmlRes = await fetch(`${base}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.ok(html.includes('CodeSentinel AI'));

    const apiRes = await fetch(`${base}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'eval(userInput);', filename: 'demo.js' })
    });
    assert.equal(apiRes.status, 200);
    const report = await apiRes.json();
    assert.equal(report.summary.high, 1);
    assert.equal(report.findings[0].ruleId, 'SEC-002');
  } finally {
    await new Promise((r) => server.close(r));
  }
});
