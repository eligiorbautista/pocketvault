# PocketVault

Offline-first personal finance tracker for **desktop and Android** — one React app,
built with Electron (desktop) and Capacitor (Android), storing everything in SQLite.
All data stays on your machine or device; no internet, cloud, telemetry, or accounts
are required.

[Download the latest release](https://github.com/eligiorbautista/pocketvault/releases/latest) —
Windows (.exe, .msi) · Android (.apk) · SHA-256 checksums.

<p align="center">
  <a href="docs/media/pocketvault-overview.mp4">
    <img src="docs/media/pocketvault-overview-poster.png" alt="PocketVault — 15-second overview" width="520">
  </a>
</p>

<p align="center">
  <a href="docs/media/pocketvault-overview.mp4"><strong>▶ Watch the 15-second overview</strong></a>
</p>

## Screenshots

<table>
  <tr>
    <td align="center"><a href="docs/media/screenshots/dashboard.jpg"><img src="docs/media/screenshots/dashboard.jpg" alt="Dashboard" width="300"></a><br><sub><b>Dashboard</b></sub></td>
    <td align="center"><a href="docs/media/screenshots/wallet.jpg"><img src="docs/media/screenshots/wallet.jpg" alt="Wallet" width="300"></a><br><sub><b>Wallet</b></sub></td>
  </tr>
  <tr>
    <td align="center"><a href="docs/media/screenshots/reports.jpg"><img src="docs/media/screenshots/reports.jpg" alt="Reports" width="300"></a><br><sub><b>Reports</b></sub></td>
    <td align="center"><a href="docs/media/screenshots/expenses.jpg"><img src="docs/media/screenshots/expenses.jpg" alt="Expenses" width="300"></a><br><sub><b>Expenses</b></sub></td>
  </tr>
</table>

## Features

- **Multi-user, local** — register/login per device; passwords hashed with bcrypt.
- **Income** — manual entry, optional receipt (image/PDF) attach, view, edit, delete.
- **Wallet** - cash, bank debit cards and e-wallets with recognisable Monogram card faces,
  including a charcoal/gold **Cash** face. Optional interest estimates on money accounts
  (rate, crediting and withholding; off by default).
  Balances are **derived** from every income, expense, debt and transfer, never stored.
  Move money with transfers, archive/restore, store an optional last 4, or design an
  "Other" wallet with a colour or your own card image. Every money record requires a
  wallet; **Cash** is the catch-all and is created automatically.
- **Expenses** — categorised, editable, filter by category/date/keyword.
- **Debts** — no-schedule / fixed-date / **monthly installment** plans, with an optional
  proof at the debt level and on every payment. Monthly debts show a generated
  **payment schedule** (each row: due date, amount, Paid/Partial/Overdue/Upcoming status,
  plus **Pay** and **Undo**); the last installment absorbs any rounding remainder. Other
  debts keep a free-form payment ledger. The list shows paid progress at a glance.
- **Budgets** — monthly limit per category with progress bars and over-budget alerts.
- **Reminders** — optional debt payment reminders: a heads-up before each due date
  (configurable lead time) and one when a payment is overdue. Android fires them even
  when the app is closed; desktop fires them while PocketVault is running.
- **Savings** - goals and sinking-fund buckets, contributions (linkable to an income record), progress.
- **CSV import** - preview a spreadsheet, map wallet names (falling back to Cash), skip invalid rows, then import income and expenses.
- **Reports** - monthly/yearly summaries with charts, PDF and CSV export.
- **Dashboard** — totals and recent activity, filterable by **month, custom date range,
  or all records**.
- **Backups** - encrypted per-account `.pvbak` backups (AES-256-GCM) with legacy `.zip` import.
  Importing never touches other accounts. The format is identical on desktop and Android
  (Android exports open the share sheet; imports use the file picker).
- **Currency** — pick any ISO 4217 currency (Philippine Peso by default) with correct symbols.
- **Custom categories** — add your own expense/budget categories beyond the defaults.
- **Responsive** - mobile-first UI from 320px to ultrawide with app-style bottom
  navigation (Home, Wallet, quick add, Reports, More); data tables collapse into
  stacked cards on phones.
- **Light / dark theme** — pick Light, Dark, or match your system; the choice is
  remembered and follows the OS preference live.
- **Archive (soft delete)** — deleting a record moves it to the Archive instead of
  erasing it; restore anything (including archived wallets and transfers) from the
  Archive page. Only Settings → Danger Zone ("Delete all data") truly deletes.

## Platforms

| Platform | Runtime | Database | Files |
| --- | --- | --- | --- |
| Desktop (Windows) | Electron | `better-sqlite3` (main process) | `userData` dir |
| Android | Capacitor 8 | `@capacitor-community/sqlite` | `@capacitor/filesystem` |

The renderer never branches on the platform: it talks to one `api` facade
(`src/renderer/src/lib/api.js`) that resolves to the Electron IPC bridge or to the
Capacitor SQLite/Filesystem adapter. Both use the **same schema** (`src/shared/schema.js`).

## Tech stack

Electron · electron-vite (Vite 7) · React 19 · React Router · Zustand · Tailwind CSS v4 ·
better-sqlite3 · Capacitor 8 (`@capacitor-community/sqlite`, `@capacitor/filesystem`,
`@capacitor/local-notifications`, `@capacitor/share`) ·
bcryptjs · react-hook-form · Recharts · date-fns · jsPDF · JSZip · sonner · lucide-react.

## Requirements

- Node.js **>= 22** and npm.
- Desktop: Windows.
- Android build (optional): the Android SDK with **platform/build-tools 36** and a
  **JDK 21** to run Gradle. Gradle auto-provisions the JDK 21 toolchain (Foojay resolver);
  `build-capacitor.sh` finds a suitable JDK for you.

## Run locally (no install needed)

```powershell
npm install
npm run dev            # or: npm run dev:desktop
```

`npm run dev` launches the Electron app with hot reload. The renderer dev server is pinned
to `http://127.0.0.1:4321` (set in `electron.vite.config.mjs`), because Windows can reserve
the `5173-5657` range for Docker/WSL, which makes Vite fail with `EACCES`. If `4321` is ever
taken, change `server.port` in that file.

> Note: `npm install` runs a `postinstall` that rebuilds native deps and ensures the
> Electron binary is present. If it was skipped by npm's script gating, run:
> `node node_modules/electron/install.js`

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` / `npm run dev:desktop` | Run the Electron app with hot reload |
| `npm run build` | Build main / preload / renderer bundles into `out/` |
| `npm run start` | Preview the production build |
| `npm test` | All smoke tests (db + backup + audit + capacitor) |
| `npm run test:stress` | Seed ~70k rows and report query timings |
| `npm run test:unit` | Vitest unit/component tests |
| `npm run test:coverage` | Unit tests with coverage thresholds (shared logic + wallet UI) |
| `npm run test:e2e` | Build + Playwright Electron E2E (includes axe a11y) |
| `npm run lint` | ESLint (flat config) |
| `npm run icons` | Render the "PV" monogram logo (desktop icons + favicon + Android source layers) |
| `npm run build:desktop` | Package the desktop app with electron-builder |
| `npm run build:win` | Package the Windows installers → `installers/windows/` |
| `./build-electron.sh` | Build the Windows installers |
| `npm run dev:mobile` | Build the web app and `cap sync` Android |
| `npm run build:mobile` | Build + sync the Android project |
| `npm run cap:sync` / `npm run cap:open` | Sync / open the native Android project |
| `npm run assets` | Regenerate Android icons + splash from `assets/icon.png` |
| `./build-capacitor.sh [debug\|release]` | Build a **signed** APK → `installers/android/PocketVault-<version>.apk` |

Prebuilt installers are Windows (NSIS `.exe` + `.msi`); the Android app ships as a signed APK/AAB.

## Versioning

PocketVault follows [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`).
`package.json` is the single source of truth: the Android build derives `versionCode` /
`versionName` from it, and the renderer receives it as `__APP_VERSION__`. Every release gets
a `CHANGELOG.md` entry and a `vX.Y.Z` tag. Schema changes that cannot be rolled back are
called out in the release notes.

## Windows build

```powershell
npm run build:win          # build bundles + package the installers
./build-electron.sh        # same, via the shell script (Git Bash / WSL)
```

This builds the main/preload/renderer bundles and packages the Windows installers
into `installers/windows/`:

- `PocketVault-<version>.exe` — NSIS installer (custom install folder, desktop shortcut).
- `PocketVault-<version>.msi` — MSI installer (x64).

`npm run build:desktop` does the same packaging but writes to the default output dir
(`dist/`). Both pass `--publish never`, so packaging a tagged build never tries to
publish to GitHub Releases.

## Android build

```bash
sh build-capacitor.sh            # signed release APK (default)
sh build-capacitor.sh debug      # debug APK (signed with the debug key)
```

The script builds the web app, regenerates icons/splash, runs `cap sync`, compiles with
Gradle, copies the APK to `installers/android/`, and verifies its signature.

- The app name and version are read from `capacitor.config.json` and `package.json`, so
  the release artifact is `installers/android/PocketVault-<version>.apk`
  (debug: `PocketVault-<version>-debug.apk`).
- Release builds are signed with `release.keystore` (generated on first run, **gitignored**).
  **Keep that file safe** — Android needs the same key to update an installed app.
- To use your own signing details, add a gitignored `keystore.properties` at the repo root
  (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`).

## Project structure

```
src/
  shared/            schema (DDL), validation, dates, money, currency, constants
  main/              Electron main process
    db/              connection, schema/migrations, validation, repositories
    services/        receipts + backup (ZIP) handling
    ipc/             validated IPC handlers (one module per domain)
  preload/           contextBridge API exposed as window.api
  renderer/          React app (routed pages, components, stores)
    src/lib/api.js          unified DatabaseAdapter facade used by the whole app
    src/lib/platform.js     Electron vs Capacitor detection
    src/lib/capacitor/      Android adapter (SQLite + Filesystem)
android/             Capacitor Android project (native shell, icons, splash)
assets/              master app logo used to generate Android icons/splash
docs/media/          README screenshots and the 15-second overview video
scripts/
  db-smoke.mjs / backup-smoke.mjs / audit-smoke.mjs   repository + service tests
  capacitor-smoke.mjs  runs the Android adapter against a real SQLite engine
  stress-smoke.mjs    ~70k-row performance/correctness suite
  generate-icon.mjs    "PV" monogram logo / icon generator (sharp)
e2e/                 Playwright Electron E2E + axe accessibility
build/               app icons for electron-builder
capacitor.config.json
```

## Data locations

- **Desktop** — database `app.getPath('userData')/pocketvault.db`, receipts in
  `app.getPath('userData')/receipts/`; backups are written wherever you choose.
- **Android** — the SQLite database lives in the app's private storage; receipts and
  exports are written to the app's private data directory (no storage permission needed).

## Security model

- `contextIsolation: true`, `nodeIntegration: false` (desktop).
- The renderer only touches privileged functionality through the unified `api` adapter —
  Electron IPC on desktop, native SQLite/Filesystem on Android. It never calls
  `window.api` directly.
- The authenticated user id is tracked in the **main process** per renderer (desktop) or in
  an in-memory session (Android); handlers never trust a user id sent from the renderer.
- All SQL uses parameterised queries; all inputs are validated before writes.
- Optional "Require password on startup" (Settings → Security) disables silent session resume.
- A strict Content-Security-Policy is injected into the production `index.html`.

## Mobile notes

- Backup **export** on Android builds the same ZIP as desktop and opens the system **share
  sheet** so you can save it to Files, Drive, etc. (no storage permission needed); **import**
  uses the file picker. Backups move freely between desktop and Android.
- Opening a receipt in the system viewer is not supported on Android (in-app preview works).
- Receipt upload uses the system file picker.
- Debt reminders need notification permission (requested the first time you enable them). The
  Android build fires them even when the app is closed; the desktop build only fires while the
  app is running.

## Manual test checklist

1. Register a user, sign out, sign back in; confirm the session persists across restart.
2. Add income with a receipt, view the receipt, edit and delete the record.
3. Add expenses in several categories; filter by category/date/keyword.
4. Create a debt (each payment type), pay installments from the schedule (partial and full),
   attach a debt proof and a per-payment proof, undo a payment, and remove a ledger entry.
5. Set budgets and confirm the over-budget alert and progress bars.
6. Create a savings goal and add a contribution linked to an income record.
7. Open Reports, change the year, export both CSV and PDF.
8. In Settings, export a backup, then import it (only this account's data is replaced; you stay signed in).
9. Register a second user and confirm you cannot see the first user's data; also confirm a backup from the first account is refused when signed in as the second.
10. Switch the dashboard period between By month, Custom range, and All records.
11. Resize the window from 320px to 1920px and confirm the layout stays usable.
12. Run `sh build-capacitor.sh`, install `installers/android/PocketVault-<version>.apk` on a device/emulator, register, add records, and confirm data survives an app restart.
13. In Settings → Reminders, enable reminders and set the lead time; confirm a debt with an
    upcoming due date schedules a notification (desktop: while running; Android: also when closed).
