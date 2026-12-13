# CodeSentinel AI

![Node.js 18+](https://img.shields.io/badge/Node.js-18%2B-339933?logoColor=white)
![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-34d399)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

> **Static Security, Secret-Leak & Cyclomatic Complexity Analyzer**

![CodeSentinel AI Preview](docs/preview.svg)

## Key Features
- Detects hardcoded API keys, `eval()`, SQL injection, DOM XSS, and unsafe shell calls
- Calculates per-file cyclomatic complexity and a 0–100 repository health score
- Interactive Web Dashboard with vulnerable/clean sample loaders
- Zero external npm dependencies—runs directly on Node.js 18+

---

## Easy Installation Guide (Visual)

![Visual Installation Guide](docs/install-guide.svg)

### Option A: Easiest Way (Download ZIP — No Git Required)
1. At the top of this GitHub page, click the green **`<> Code`** button and choose **`Download ZIP`**.
2. Right-click the downloaded ZIP file and click **`Extract All...`** (or double-click on macOS).
3. Open a terminal inside the extracted **`codesentinel-ai`** folder:
   - **Windows:** Open the folder, click the address bar, type `powershell`, and press **Enter**.
   - **macOS / Linux:** Open Terminal and run `cd path/to/codesentinel-ai`.
4. Start the Web UI:
   ```bash
   node src/cli.mjs serve
   ```
5. Open **`http://127.0.0.1:8020`** in Chrome, Brave, Edge, or Safari.

### Option B: Using Git (Developers)
```bash
git clone https://github.com/Naitik77-ai/codesentinel-ai.git
cd codesentinel-ai
node src/cli.mjs serve
```

---

## CLI Usage
```bash
# Start Web UI on http://127.0.0.1:8020
node src/cli.mjs serve

# Run directly from the command line
node src/cli.mjs scan .
```

## REST API Endpoints
| Endpoint | Description |
| --- | --- |
| `GET /` | Serves the interactive CodeSentinel Dashboard |
| `POST /api/analyze` | Scans submitted code snippet or local directory path |

## Running Automated Tests
```bash
npm test
```

## License
MIT — see [LICENSE](LICENSE).
