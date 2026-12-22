# Layer 2 Overlay: Desktop, CLI, Local-System & Agent Tooling Security

Load this overlay alongside `universal-redteam-lenses.md` **only** when shipped desktop, CLI, localhost-daemon, native/FFI, or agent/IDE plugin product surfaces exist (Electron `electron`, `src-tauri/`, active `windows/`/`macos/`/`linux/` or WPF/WinForms/MAUI `*.csproj` desktop targets, published CLI entry points `"bin"`/`[project.scripts]`/`cmd/`/`[[bin]]`, shipped `localhost` HTTP/WebSocket daemons, C/C++/`unsafe` Rust/FFI bridges, or MCP/IDE `.mcp.json`/`plugin.json`—excluding repo-internal dev/hook scripts like `scripts/save-guard.sh` or unused scaffold dirs). Also supplies embedded Mode 3 attacker slices (§1–§4) for endpoint/CLI/MCP diffs.

---

## 1. Desktop & Hybrid WebView / IPC Sandboxing (Electron, Tauri, WebView2, Desktop UI)
- **Renderer-to-OS RCE Isolation**: In Electron `BrowserWindow`/` webPreferences`, flag `nodeIntegration: true`, `contextIsolation: false`, `sandbox: false`, `webSecurity: false`, or preload scripts exposing raw `ipcRenderer`, `fs`, or `child_process` instead of narrow, typed `contextBridge.exposeInMainWorld` methods with sender-frame origin validation (`event.senderFrame.url`).
- **Tauri & Native Capabilities**: Audit `src-tauri/capabilities/` (`tauri.conf.json`) for wildcard `fs` scopes (`$HOME/**`, `**`) or unrestricted `shell:allow-execute` / sidecar command arguments reachable from WebView content.
- **External Open & Custom Protocol Handlers**: Flag `shell.openExternal`, `Process.Start(UseShellExecute=true)`, `open`, or `xdg-open` passed unvalidated URLs/paths (`file://`, `ms-msdt:`, SMB `\\attacker\share`, or CLI flags). Enforce strict `https:`/`mailto:` scheme allowlists and sanitize custom URI deep-link arguments (`myapp://...`) against quote/flag breakouts.

## 2. Localhost Daemons & Browser-to-Localhost Pivot Prevention
- **Loopback Binding**: Flag local companion/dev/MCP HTTP or WebSocket servers binding `0.0.0.0` or `::` by default instead of `127.0.0.1` / `::1` (exposing the user's machine to LAN/Wi-Fi peers).
- **DNS-Rebinding & Cross-Site Localhost Hijacking**: Any webpage open in the user's browser can send requests to `127.0.0.1`. Verify local HTTP/WebSocket servers validate the `Host` header against `127.0.0.1`/`localhost` (blocking DNS rebinding), reject cross-origin `Origin` headers (never `Access-Control-Allow-Origin: *`), and require a high-entropy local bearer/CSRF token on every state-changing or command route.

## 3. OS Execution, Search Paths, Links, Temp Files & Native/FFI Memory
- **Argument Injection (`CWE-88`)**: Even with `shell: false` / argument arrays, untrusted inputs starting with `-` or `--` passed to `git`, `ssh`, `tar`, `rg`, `curl`, or `ffmpeg` can execute commands (e.g., `--upload-pack`, `-oProxyCommand`). Require `--` end-of-options delimiters or leading-dash rejection.
- **Untrusted Search Path & Binary/DLL Hijacking (`CWE-426`/`427`)**: Flag spawning bare executable names when CWD or user-writable directories precede system paths (especially Windows CWD resolution), or loading dynamic libraries (`LoadLibrary`/`dlopen`/FFI) from unverified relative paths.
- **Symlinks, Windows Hardlinks/Junctions & Temp Files (`CWE-59`/`61`/`65`, `CWE-377`/`379`)**: Resolve `realpath`/reparse points on **every** extracted or written path segment (blocking symlink and Windows junction/hardlink escapes outside the target root). Create temp files/dirs atomically (`mkdtemp`/`O_EXCL`) with user-only permissions (`0600`/`0700` or restrictive Windows ACLs)—never predictable `/tmp/<name>` paths.
- **Native / FFI Memory Safety (`OWASP X02:2025`)**: When C, C++, `unsafe` Rust, JNI, or Dart/Node/Python FFI exists, audit buffer lengths (`CWE-119`/`120`), integer overflow before allocation (`CWE-190`), use-after-free/double-free (`CWE-415`/`416`), and uncontrolled format strings.

## 4. Auto-Updaters, Supply-Chain Hooks & Local Agent/MCP Tool Boundaries
- **Signed Auto-Updates & Binary Downloads (`CWE-494`)**: Verify auto-updaters, installers, and runtime plugin/model downloaders enforce TLS + cryptographic signature or pinned SHA-256 verification before executing or loading artifacts.
- **Workspace & Lifecycle Hook Poisoning (`OWASP A03:2025`)**: Flag workflows or tools that auto-trust cloned repo configs (`.vscode/tasks.json`, `.vscode/settings.json`, `.mcp.json`, git hooks, `npm`/`pip` install scripts) or interpolate untrusted PR/issue data into CI shell steps.
- **Local AI / MCP Tool Containment (`LLM06`)**: Verify local MCP servers and agent tools enforce workspace path canonicalization, redact secrets from tool outputs, and gate destructive file writes outside the workspace, shell execution, or outbound network exfiltration behind explicit human confirmation.
