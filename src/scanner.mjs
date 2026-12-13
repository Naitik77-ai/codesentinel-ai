import fs from 'node:fs';
import path from 'node:path';
import { SECURITY_RULES } from './rules.mjs';

const CODE_EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py']);
const IGNORE_DIRS = new Set(['node_modules', '.git', '.venv', 'dist', 'build', '__pycache__']);

export function computeComplexity(source) {
  const branchMatches = source.match(/\b(if|else\s+if|elif|for|while|case|catch|except)\b|&&|\|\||\?/g);
  const lines = source.split(/\r?\n/).length;
  const complexity = 1 + (branchMatches ? branchMatches.length : 0);
  return { lines, complexity };
}

export function analyzeSource(filePath, source) {
  const lines = source.split(/\r?\n/);
  const findings = [];

  for (let i = 0; i < lines.length; i++) {
    const lineText = lines[i];
    for (const rule of SECURITY_RULES) {
      if (rule.pattern.test(lineText)) {
        findings.push({
          ruleId: rule.id,
          severity: rule.severity,
          title: rule.title,
          file: filePath,
          line: i + 1,
          snippet: lineText.trim().slice(0, 120),
          fix: rule.fix
        });
      }
    }
  }

  const metrics = computeComplexity(source);
  if (metrics.complexity > 25) {
    findings.push({
      ruleId: 'QUAL-001',
      severity: 'low',
      title: `High Cyclomatic Complexity (${metrics.complexity})`,
      file: filePath,
      line: 1,
      snippet: `${metrics.lines} lines, complexity ${metrics.complexity}`,
      fix: 'Split branching logic into small single-purpose helper functions with early returns.'
    });
  }

  return { file: filePath, ...metrics, findings };
}

function collectCodeFiles(rootDir) {
  const results = [];
  if (!fs.existsSync(rootDir)) return results;

  const stat = fs.statSync(rootDir);
  if (stat.isFile()) {
    results.push({ rel: path.basename(rootDir), fullPath: rootDir });
    return results;
  }

  const stack = [rootDir];
  while (stack.length > 0) {
    const current = stack.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (!IGNORE_DIRS.has(entry.name)) stack.push(fullPath);
        continue;
      }
      if (CODE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        results.push({ rel: path.relative(rootDir, fullPath).replace(/\\/g, '/'), fullPath });
      }
    }
  }
  return results;
}

export function calculateHealthScore(findings) {
  const weights = { high: 18, medium: 8, low: 3 };
  const penalty = findings.reduce((acc, item) => acc + (weights[item.severity] || 3), 0);
  return Math.max(0, 100 - penalty);
}

export function scanDirectory(targetDir) {
  const root = path.resolve(targetDir);
  const files = collectCodeFiles(root).map(({ rel, fullPath }) =>
    analyzeSource(rel, fs.readFileSync(fullPath, 'utf8'))
  );

  const allFindings = files.flatMap((f) => f.findings);
  return {
    root,
    scannedFiles: files.length,
    healthScore: calculateHealthScore(allFindings),
    summary: {
      high: allFindings.filter((f) => f.severity === 'high').length,
      medium: allFindings.filter((f) => f.severity === 'medium').length,
      low: allFindings.filter((f) => f.severity === 'low').length
    },
    findings: allFindings,
    files: files.map(({ file, lines, complexity }) => ({ file, lines, complexity }))
  };
}
