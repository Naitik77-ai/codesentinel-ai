import { scanDirectory } from './scanner.mjs';
import { startServer } from './server.mjs';

const [, , cmd = 'scan', target = '.'] = process.argv;

if (cmd === 'serve') {
  const port = Number(process.argv[3] || 8020);
  startServer(port);
} else if (cmd === 'scan') {
  const report = scanDirectory(target);
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`\nCodeSentinel AI Report — ${report.root}`);
    console.log(`Files: ${report.scannedFiles} | Health Score: ${report.healthScore}/100`);
    console.log(`Findings: High=${report.summary.high}, Medium=${report.summary.medium}, Low=${report.summary.low}\n`);
    for (const f of report.findings) {
      console.log(`[${f.severity.toUpperCase()}] ${f.ruleId} ${f.title} (${f.file}:${f.line})`);
      console.log(`  Fix: ${f.fix}`);
    }
  }
} else {
  console.log('Usage: node src/cli.mjs [scan <path> [--json] | serve [port]]');
}
