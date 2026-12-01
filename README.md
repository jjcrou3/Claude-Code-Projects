# TRU Executive Task Board

An executive task board for the CEO of Technical Risk Underwriters (TRU).

Tasks flow automatically from **flagged Outlook email, Teams messages, Planner and the calendar** through **Power Automate** into two SharePoint lists (`ExecTasks`, `ExecMeetings`). A dashboard shows them in priority bins (Critical / High / Medium / Low) with drag to re-prioritise, dismiss with undo, progress bars and today's meetings. A shorthand box, and a Copilot Studio agent ("Board Assistant") in Teams, accept quick commands:

```
+ call board chair @legal !1 fri     add a Critical task for Legal, due Friday
board deck 80%                       set progress
x vendor contract                    mark done
- newsletter                         dismiss (r newsletter restores)
```

Brand purple `#461870` (pending confirmation from marketing).

## Layout

| Path | What it is |
|---|---|
| `dashboard/index.html` | The dashboard. **Single source of truth** for the board's look and behaviour. Opens standalone in demo mode (sample data in your browser); `CONFIG.mode = "sharepoint"` reads/writes the lists. |
| `dashboard/logo.png` | TRU logo (optional – add it here; without it a "TRU" text badge is shown). |
| `spfx/` | SharePoint Framework 1.20 web part that hosts the dashboard in a Shadow DOM. See [`spfx/README.md`](spfx/README.md). |
| `spfx/scripts/build-assets.js` | Generates the web part's board code from `dashboard/index.html` (runs automatically on every build). |
| `tests/smoke.js` | Browser smoke test: standalone page, compiled web part, and SharePoint mode against a mocked REST API. |
| `docs/ARCHITECTURE.md` | Components, data flow, security model, what is / isn't verified. |
| `docs/LISTS.md` | Exact SharePoint column definitions. |
| `docs/BUILD-GUIDE.md` | Phased rollout plan with owners and acceptance checks. |
| `docs/CLICK-BY-CLICK.md` | Step-by-step: site, lists, web part, the flows, the agent. |
| `docs/AGENT.md` | Copilot Studio "Board Assistant" setup and shorthand grammar. |
| `docs/GITHUB-SETUP.md` | Repo conventions, project board and the 12 rollout issues. |
| `claims-map/` | Separate tool: interactive US claims heat map for Underwriting and Risk Management. See [`claims-map/README.md`](claims-map/README.md). |

## Quick start

- **See it:** open `dashboard/index.html` in a browser (demo data, stays in that browser).
- **Build the web part** (Node 18.17.1+ and < 19):
  ```bash
  cd spfx && npm install && npm run package
  ```
  Output: `spfx/sharepoint/solution/tru-exec-board.sppkg`.
- **Test:** after the build, from the repo root (needs Playwright):
  ```bash
  node tests/smoke.js
  ```

## Status

| Item | Status |
|---|---|
| Dashboard (demo mode) | Working, covered by `tests/smoke.js` |
| SPFx package build | Working (`npm run package`, Node 18) |
| SharePoint REST read/write | Tested against a mock only – needs a real tenant test |
| Power Automate flows, Copilot Studio agent | Documented, not built yet |

## Rules

- SharePoint column internal names (`Source`, `Status`, `Priority`, `Progress`, `DueDate`, `Owner`, `SourceId`, `TaskLink`, `Dismissed`; meetings: `Start`, `End`, `Prep`, `MeetingLink`, `EventId`) are used literally by the code. Do not rename them.
- Never commit flow URLs, tokens, tenant IDs or personal data.
- Edit only `dashboard/index.html` for board changes; never edit `spfx/src/webparts/execBoard/generated/`.
