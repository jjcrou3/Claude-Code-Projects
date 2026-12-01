# Architecture

## What the system does
The TRU Executive Task Board gives the CEO one screen showing what needs attention. Tasks arrive automatically from flagged Outlook email, Teams messages, Planner and the calendar. They are stored in two SharePoint lists on a private site called **ExecBoard**. A dashboard reads those lists and shows them in priority bins (Critical, High, Medium, Low).

## Components

```
 Outlook (flagged email) --+
 Teams ("Add to Exec Board")+--> Power Automate flows --> SharePoint site "ExecBoard"
 Planner (every 15 min) ----+                              |-- ExecTasks   (list)
 Calendar (daily)  -------------------------------------->  |-- ExecMeetings (list)
                                                            |
                         +----------------------------------+
                         |                                  |
                 Dashboard (web part)              Copilot Studio agent
                 reads/writes lists                "Board Assistant" in Teams
                 (REST, user's own rights)         reads/writes ExecTasks
                         ^                                  ^
                         +--------- CEO / assistants -------+
                                    (same shorthand)
```

| Component | What it is | Where it lives |
|---|---|---|
| ExecBoard site | Private SharePoint team site; CEO and assistants are members | SharePoint Online |
| ExecTasks, ExecMeetings | The two lists that hold all data | ExecBoard site (see LISTS.md) |
| Flows 1-4 | Power Automate flows that feed the lists | Power Automate |
| Flow 5 (optional) | HTTP "Command" flow that forwards typed shorthand to the agent | Power Automate |
| Dashboard | HTML page, packaged as the SPFx web part "TRU Executive Task Board" | `dashboard/index.html`, `spfx/` |
| Board Assistant | Copilot Studio agent used in Teams (see AGENT.md) | Copilot Studio |

## Data flow
1. A flag, Teams action, Planner task or calendar event triggers a flow.
2. The flow looks up the item by its key (`SourceId` or `EventId`). If it exists it updates it; if not, it creates it. This stops duplicates.
3. The dashboard reads the lists and draws the board.
4. The CEO or assistant changes things on the board (drag, dismiss, progress, shorthand) or in Teams through the agent. Both write back to the same list.
5. Flows never overwrite what people set on the board: Priority, Dismissed (tasks) and Prep (meetings) are left alone on update.

## The two dashboard modes
The mode is set in the CONFIG block at the top of `dashboard/index.html` (in the web part it is the **Mode** property).

| | Demo | SharePoint |
|---|---|---|
| Data | Sample tasks, stored in the browser's localStorage | Real lists ExecTasks and ExecMeetings |
| Who sees changes | Only that browser | Everyone with access to the site |
| Access | SharePoint REST not used | SharePoint REST using the signed-in user's own permissions |
| Refresh | None needed | Polls every 30 seconds (`pollSeconds`) |
| Use for | Design review, training | Production |

In SharePoint mode the page shows "Live" when it can reach the lists and "Offline" when it cannot. Only today's meetings are shown (meetings whose Start date is today). The board reads the latest 500 tasks and 30 meetings.

## Security model
- No secrets are stored in the code. The dashboard holds no passwords or tokens; it uses the signed-in user's SharePoint session.
- The site is private. List permissions inherit from the site, so only the CEO and named assistants can read or write.
- Flows run under the connection owner's identity. Use a dedicated service account, or at least a second owner (see BUILD-GUIDE.md).
- The optional Command flow URL is a secret. Anyone holding it can post commands. Leave it blank unless needed, and never commit it to Git.
- A DLP policy must allow SharePoint, Outlook, Teams and Planner in the same connector group.

## What is verified and what is not

| Item | Status |
|---|---|
| Demo dashboard in a browser (shorthand, dismiss/undo, bins, search) | Verified – automated, `tests/smoke.js` |
| SPFx 1.20 `npm install` + `npm run package` → `tru-exec-board.sppkg` (Node 18.20) | Verified – builds with no errors |
| Compiled web-part code mounted in a Shadow DOM | Verified – automated, `tests/smoke.js` |
| SharePoint REST calls (digest, create, MERGE update, date handling, escaping) | Verified against a **mock** of the REST API only |
| SharePoint list read/write against a real tenant | NOT verified yet |
| Flows 1-5 | NOT verified yet |
| Copilot Studio agent | NOT verified yet |
| Deployment of the `.sppkg` to a tenant | NOT verified yet |

SPFx build: see spfx/README.md.

Treat everything marked "not verified" as untested until the UAT in BUILD-GUIDE.md (Phase 5) is done.
