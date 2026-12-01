# GitHub setup

## 1. Repository
1. In GitHub select **+** > **New repository**.
2. Owner: the owner chosen in Phase 0. Name: `Claude-Code-Projects` (or your choice).
3. Set visibility to **Private**.
4. Create it and push the project.

Committed: `dashboard/`, `spfx/` source, `docs/`.
Ignored (never committed): `node_modules`, `lib`, `temp`, `dist`, `solution`, `*.sppkg`, and any secrets (flow URLs, tokens, `.env` files). Store the built `.sppkg` outside Git (for example in the site app catalog).

## 2. Branching
1. `main` is protected: **Settings** > **Branches** > **Add branch protection rule**, pattern `main`, tick **Require a pull request before merging**.
2. Do work on a feature branch, for example `feature/planner-flow-docs`.
3. Open a pull request, get one review, then merge.

## 3. Project board
1. Open your organisation or profile, then the **Projects** tab > **New project**.
2. Choose the **Board** layout and name it **Executive Task Board rollout**.
3. Edit the Status field (project settings) so the columns are **Backlog**, **In progress**, **Blocked**, **Done**.
4. Link it to the repository: open the repository, **Projects** tab > **Link a project**, pick the project.
5. Create the labels first (repository **Issues** > **Labels**): decision, it, sharepoint, flow, agent, dev, test.
6. Create the 12 issues below. In the project use **Add item** and pick each issue; set them to Backlog.

## 4. Issues

### 1. Confirm TRU brand purple #461870 with marketing
Label: `decision`
The dashboard uses #461870 as the brand colour. Marketing has not confirmed it.
- [ ] Marketing replies in writing
- [ ] Colour updated in dashboard and web part if different
- [ ] Decision noted on this issue

### 2. Provision private ExecBoard SharePoint site with site app catalog
Label: `it`
Create a private team site and enable the site collection app catalog so the web part can be deployed.
- [ ] Site is private; CEO and assistants are Members
- [ ] `Add-SPOSiteCollectionAppCatalog` run, "Apps for SharePoint" library exists
- [ ] Site address recorded (not in Git)

### 3. Create ExecTasks and ExecMeetings lists per docs/LISTS.md
Label: `sharepoint`
Both lists use exact internal column names; the code depends on them.
- [ ] All columns created with exact names and types
- [ ] Progress is a plain number 0-100 (no percentage)
- [ ] SourceId and EventId indexed; Modified and Start indexed

### 4. Decide whose mailbox feeds the board and grant access
Label: `decision`
The flagged-email flow reads one mailbox. Decide which and how the flow account gets access.
- [ ] Mailbox chosen by the CEO
- [ ] Access method agreed (own connection, or delegate/service account)
- [ ] IT confirms access works

### 5. Build flow: flagged Outlook email -> ExecTasks
Label: `flow`
Flow "ExecBoard – Flagged email" creates one task per flagged email.
- [ ] Flagging an email creates one task (Source Email, Status Open)
- [ ] High importance gives Priority High, otherwise Medium
- [ ] Flagging the same email again creates no duplicate

### 6. Build flow: Teams message action -> ExecTasks
Label: `flow`
Flow "ExecBoard – Teams message" adds a Teams message as a task via the message action.
- [ ] "Add to Exec Board" appears in the message "More actions" menu
- [ ] Task has Source Teams, a title of up to 120 characters and a link
- [ ] Repeating on the same message updates, not duplicates

### 7. Build flow: Planner sync -> ExecTasks
Label: `flow`
Flow "ExecBoard – Planner sync" runs every 15 minutes.
- [ ] New Planner tasks appear with the right Status and Progress
- [ ] Changes in Planner update the task
- [ ] Priority and Dismissed set on the board are never overwritten

### 8. Build flow: calendar -> ExecMeetings
Label: `flow`
Flow "ExecBoard – Calendar" loads today's meetings daily.
- [ ] Today's meetings appear with correct times
- [ ] Re-running creates no duplicates
- [ ] Prep set on the board is not overwritten

### 9. Build Copilot Studio agent "Board Assistant"
Label: `agent`
Follow docs/AGENT.md.
- [ ] Agent published to Teams for the CEO and assistants only
- [ ] All test phrases in AGENT.md pass
- [ ] Unknown names reply "No task matches ..."

### 10. Package SPFx web part and deploy to site app catalog
Label: `dev`
Build `tru-exec-board.sppkg` and deploy it to the ExecBoard site.
- [ ] `npm run package` succeeds
- [ ] Package uploaded to the site app catalog and added to the site
- [ ] Page "Board" shows the web part

### 11. Switch board to SharePoint mode and run end-to-end UAT with CEO and assistant
Label: `test`
Run the system on real data for a few days.
- [ ] Mode = SharePoint and status shows "Live"
- [ ] Email, Teams, Planner and calendar items all reach the board
- [ ] Drag, dismiss/undo, progress and command box work for the CEO
- [ ] Problems logged as issues

### 12. Security review: permissions, flow ownership, DLP, no secrets in repo
Label: `it`
Check the setup before go-live.
- [ ] Site and list permissions limited to CEO, assistants and IT
- [ ] Each flow has a service account or second owner
- [ ] DLP allows SharePoint, Outlook, Teams and Planner together
- [ ] Repository searched: no flow URLs, tokens, tenant IDs or personal data

## 5. Build the package locally
Needs Node 18.17.1 or later, but below 19.
1. `cd spfx`
2. `npm ci` (or `npm install`)
3. `npm run package`
4. Output: `spfx/sharepoint/solution/tru-exec-board.sppkg`

See spfx/README.md for details and troubleshooting.
