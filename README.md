# RightClickAdd

Add, edit, toggle and organize the entries that appear when you right-click a folder in Windows Explorer.

![Windows 11](https://img.shields.io/badge/Windows%2011-0078D4?logo=windows11&logoColor=white)
![Tauri v2](https://img.shields.io/badge/Tauri-v2-FFC131?logo=tauri&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)

## Features

- **View all context menu entries** — scans both `HKCR` and `HKCU` registry hives
- **Add new entries** — GUI apps or CLI commands, with automatic command builder
- **Edit entries** — rename, change icon, update command
- **Toggle entries on/off** — disable without deleting
- **Custom icons** — pick any `.exe`, `.dll`, or `.ico` as icon source
- **Sections** — organize entries into nested categories (frontend-only, does not affect the registry)
- **Drag & drop** — reorder entries across sections
- **Windows 11 native look** — WinUI 3 colors, Segoe UI Variable font, system accent color
- **Dark / Light theme** — follows system preference, manual toggle available

## Requirements

- Windows 10/11
- [Rust](https://rustup.rs/) (stable)
- [Node.js](https://nodejs.org/) >= 18
- [WebView2](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) (pre-installed on Windows 11)

## Development

```bash
# Install dependencies
npm install

# Run in development mode (hot-reload frontend + Tauri window)
npm run tauri dev

# Build production installer
npm run tauri build
```

The production build outputs an `.msi` installer and a portable `.exe` in `src-tauri/target/release/bundle/`.

## How it works

The app reads and writes Windows Registry keys under:

- `HKEY_CLASSES_ROOT\Directory\shell\` — system-wide entries
- `HKCU\Software\Classes\Directory\shell\` — per-user entries

Both `Directory\shell` (folder right-click) and `Directory\Background\shell` (background right-click) are kept in sync.

Registry operations are performed through PowerShell scripts executed from the Rust backend. Entries created by this app are tagged with `ManagedBy=ContextMenuManager` so they can be safely identified and removed.

> **Note:** Modifying `HKCR` entries requires running the app as Administrator.

## Tech stack

| Layer | Technology |
|-------|-----------|
| Desktop runtime | Tauri v2 |
| Backend | Rust (PowerShell via `std::process::Command`) |
| Frontend | React 19, Vite 7 |
| Styling | Tailwind CSS v4, CSS custom properties (WinUI 3 tokens) |
| UI primitives | Radix UI (Dialog, Switch, Tooltip) |
| Drag & drop | @dnd-kit |
| Animations | Framer Motion |

## License

MIT
