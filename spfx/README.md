# SPFx web part – TRU Executive Task Board

SharePoint Framework **1.20** web part (no framework), scaffolded with `@microsoft/generator-sharepoint@1.20.0`. It hosts the dashboard from `../dashboard/index.html` inside a Shadow DOM, so the board's CSS and SharePoint's CSS don't affect each other.

## How the board code gets in

`scripts/build-assets.js` reads `../dashboard/index.html` and writes (git-ignored):

- `src/webparts/execBoard/generated/boardAssets.ts` – CSS (`:root`→`:host`, `body`→`.tru-root`), markup, logo as a data URI if `dashboard/logo.png` exists.
- `src/webparts/execBoard/generated/boardApp.ts` – the dashboard script wrapped as `mountBoard({root, config, siteUrl})`, returning a dispose function.

It relies on these markers in `index.html` – keep them:
`<!--@board-begin-->` / `<!--@board-end-->` around the markup, `/*@host-begin ... /*@host-end*/` around the host block, and a `function dispose()` in the script.

The script runs automatically as a gulp pre-build task, so `gulp serve`, `npm run build` and `npm run package` always use the current dashboard. `scripts/build-assets.ps1` is a Windows wrapper for running it by hand.

## Build

Requires **Node 18** (≥ 18.17.1, < 19) – SPFx 1.20's build refuses other versions. With nvm: `nvm install 18 && nvm use 18`.

```bash
npm install
npm run package      # clean + ship bundle + package-solution
```

Output: `sharepoint/solution/tru-exec-board.sppkg`. Other scripts: `npm run build` (debug bundle), `npm run serve` (local workbench), `npm run build-assets`.

Verified on 2026-12-01 with Node 18.20.8: `npm install` and `npm run package` complete with no TypeScript, lint or webpack errors, and the compiled board code passes `../tests/smoke.js`. Not yet deployed to a tenant.

## Web part properties

| Property | Default | Notes |
|---|---|---|
| Mode | Demo | Switch to **SharePoint lists** for real data. |
| Tasks list title | `ExecTasks` | |
| Meetings list title | `ExecMeetings` | |
| Site URL | blank | Blank = the site the page is on. |
| Refresh every (seconds) | 30 | 10–300. |
| Command flow URL | blank | Optional. Leave blank so shorthand is applied directly with the user's own permissions. If set, it's a secret visible to page editors; never commit it. |

## Configuration changes from the generator defaults

- `tsconfig.json`: `target` es2017, `lib` es2017/dom/dom.iterable (the board uses async/await and iterates `Set`s; es5 would mis-compile spreads).
- Removed the sample SCSS, welcome images, `@fluentui/react` and `sp-office-ui-fabric-core` (unused).
- Manifest hosts: SharePoint web part, full page, Teams tab.

## Fallback if the build breaks

Generate a blank SPFx 1.20 "No framework" web part named `ExecBoard` with `yo @microsoft/sharepoint`, then copy over `src/webparts/execBoard/*`, `scripts/`, `gulpfile.js`, and the `tsconfig.json` changes above.
