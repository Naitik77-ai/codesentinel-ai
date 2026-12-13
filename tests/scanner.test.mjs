import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSource, computeComplexity, scanDirectory } from '../src/scanner.mjs';

test('analyzeSource detects secrets, SQL injection, and XSS sinks', () => {
  const sample = [
    'const apiKey = "secret_token_9876543210";',
    'const q = "SELECT * FROM accounts WHERE name = " + userName;',
    'el.innerHTML = userInput;'
  ].join('\n');

  const result = analyzeSource('vuln.js', sample);
  const ids = result.findings.map((f) => f.ruleId);
  assert.ok(ids.includes('SEC-001'));
  assert.ok(ids.includes('SEC-003'));
  assert.ok(ids.includes('SEC-004'));
});

test('computeComplexity counts branching paths accurately', () => {
  const { complexity } = computeComplexity('if (a && b) { for (let i=0;i<3;i++) {} }');
  assert.equal(complexity, 4);
});

test('scanDirectory scans the repository cleanly', () => {
  const report = scanDirectory('src');
  assert.ok(report.scannedFiles >= 4);
  assert.ok(report.healthScore >= 0 && report.healthScore <= 100);
});
