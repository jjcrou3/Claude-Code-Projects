# Build guide

This is the plan. Step-by-step clicks are in [CLICK-BY-CLICK.md](CLICK-BY-CLICK.md). Column details are in [LISTS.md](LISTS.md), the agent in [AGENT.md](AGENT.md), and repository work in [GITHUB-SETUP.md](GITHUB-SETUP.md).

Roles: **IT** = Microsoft 365 / SharePoint admin. **Assistant** = executive assistant who will run the board. **Developer** = person who builds the web part package.

Quick preview without any setup: open `dashboard/index.html` in a browser. It runs in demo mode with sample data that stays in that browser.

## Overview

| Phase | Goal | Who |
|---|---|---|
| 0 | Decisions | CEO, assistant, IT |
| 1 | Site and lists | IT, assistant |
| 2 | Deploy the web part | Developer, IT |
| 3 | Build the flows | Assistant (IT helps with accounts) |
| 4 | Build the agent | Assistant |
| 5 | Test and go live | Assistant, CEO, IT |

## Phase 0: Decisions
Do these before building.
1. Decide whose mailbox feeds the flagged-email flow (the CEO's own, or a delegate's) and how access is granted.
2. Confirm the brand colour. Current value is purple #461870, pending marketing confirmation.
3. Decide the GitHub owner (organisation or account) for the private repository.
4. Decide who owns the flows (service account, plus a second owner).

Acceptance:
- [ ] Mailbox decision written down
- [ ] Brand colour confirmed or accepted as provisional
- [ ] GitHub owner named
- [ ] Flow owner account named

## Phase 1: Site and lists
IT creates the private ExecBoard site and the site app catalog. The assistant creates the lists.
1. Create the private team site "ExecBoard"; add the CEO and assistants as Members.
2. Enable the site app catalog (SharePoint admin PowerShell).
3. Create ExecTasks and ExecMeetings exactly as in LISTS.md.

Acceptance:
- [ ] Only the CEO, assistants and IT can open the site
- [ ] Every column exists with the exact internal name
- [ ] Progress stores 80, not 0.8
- [ ] SourceId and EventId are indexed

## Phase 2: Deploy the web part
Developer builds `tru-exec-board.sppkg` (see GITHUB-SETUP.md section 5 and spfx/README.md). IT uploads it to the site app catalog, the assistant adds it to the site and builds the "Board" page.

Acceptance:
- [ ] Package uploaded and enabled
- [ ] App added to the site
- [ ] Page "Board" shows the web part
- [ ] Mode = SharePoint, status shows "Live"
- [ ] A task added in the list appears on the board within about 30 seconds

## Phase 3: Flows
Assistant builds flows 1 to 4 (flow 5 optional). IT confirms the DLP policy and the owner account.

Acceptance:
- [ ] Flag an email: one task appears, with the right priority. Flag it again: still one task.
- [ ] Teams "Add to Exec Board" creates one task
- [ ] A Planner task appears, and its progress follows Planner. A priority set on the board is not overwritten.
- [ ] Today's meetings appear; Prep set on the board is not overwritten
- [ ] Each flow has a second owner

## Phase 4: Agent
Assistant builds "Board Assistant" in Copilot Studio following AGENT.md.

Acceptance:
- [ ] Every test phrase in AGENT.md gives the expected result
- [ ] Agent is available in Teams only to the CEO and assistants

## Phase 5: UAT and go-live
1. The assistant and CEO use the board for a few working days with real items.
2. Log problems as GitHub issues.
3. IT does the security review: permissions, flow ownership, DLP, no secrets in the repository.
4. Go live: pin the Board page in Teams or the CEO's browser favourites.

Acceptance:
- [ ] CEO can re-prioritise by drag, dismiss and undo, and use the command box
- [ ] No duplicate tasks after three days
- [ ] Security review signed off
- [ ] Support contact named
