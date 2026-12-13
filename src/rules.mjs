export const SECURITY_RULES = [
  {
    id: 'SEC-001',
    severity: 'high',
    title: 'Hardcoded API Key or Secret',
    pattern: /(?:api[_-]?key|secret[_-]?key|access[_-]?token|password)\s*[:=]\s*['"`][A-Za-z0-9_\-]{12,}['"`]/i,
    fix: 'Move credentials to environment variables (.env) and read them via process.env / os.environ.'
  },
  {
    id: 'SEC-002',
    severity: 'high',
    title: 'Dynamic Code Execution (eval / Function)',
    pattern: /\b(?:eval|exec)\s*\(|new\s+Function\s*\(/,
    fix: 'Replace dynamic eval/exec with structured JSON parsing or an explicit dispatch table.'
  },
  {
    id: 'SEC-003',
    severity: 'high',
    title: 'Potential SQL Injection via String Interpolation',
    pattern: /(?:SELECT|INSERT|UPDATE|DELETE)\b[^;\n]*(?:\$\{[^}]+\}|['"]\s*\+\s*[a-zA-Z_]\w*)/i,
    fix: 'Use parameterized queries / prepared statements instead of string concatenation.'
  },
  {
    id: 'SEC-004',
    severity: 'medium',
    title: 'DOM XSS Sink (innerHTML / document.write)',
    pattern: /\.innerHTML\s*=|document\.write\s*\(/,
    fix: 'Use textContent or build DOM nodes via document.createElement to avoid HTML injection.'
  },
  {
    id: 'SEC-005',
    severity: 'high',
    title: 'Unsafe Shell Command Interpolation',
    pattern: /(?:execSync|exec|system|popen)\s*\(\s*(?:`[^`]*\$\{|f['"][^'"]*\{)/,
    fix: 'Use execFile/spawn or subprocess.run with an argument list and shell=False.'
  },
  {
    id: 'SEC-006',
    severity: 'medium',
    title: 'Unsafe Deserialization (pickle / yaml.load)',
    pattern: /\bpickle\.loads\s*\(|\byaml\.load\s*\(/,
    fix: 'Use json.loads or yaml.safe_load instead of untrusted binary/YAML deserializers.'
  }
];
