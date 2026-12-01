# Board Assistant (Copilot Studio agent)

The agent lets the CEO or an assistant update the board from Teams using the same shorthand as the dashboard command box. Status: not verified yet (see ARCHITECTURE.md).

## Shorthand

### Adding a task
`+ title [@owner] [!priority] [date]`
Creates a task with Source Manual and Status Open. Default priority is Medium.
Example: `+ call board chair @legal !1 fri`

### Single-letter commands
| Command | Effect |
|---|---|
| `x name` | Done (Status Done, Progress 100) |
| `b name` | Blocked |
| `s name` | Start (In Progress) |
| `- name` | Dismiss (Dismissed = Yes) |
| `r name` | Restore (Dismissed = No) |

### Changing a task (no leading letter)
| Example | Effect |
|---|---|
| `name 80%` | Set progress. 100% sets Status Done. If the task is Open (or Done) and progress is under 100, Status becomes In Progress. |
| `name !hi` | Set priority |
| `name -> mon` or `name by fri` | Set due date |
| `name @owner` | Set owner |

Modifiers can be combined: `budget review 50% !high by fri @cfo`.

### Priorities
| Word | Priority |
|---|---|
| !1 !crit !c !critical | Critical |
| !2 !hi !h !high | High |
| !3 !med !m | Medium |
| !4 !lo !l !low | Low |

### Dates
| Word | Meaning |
|---|---|
| today, tod | Today |
| tmr, tmrw, tomorrow | Tomorrow |
| eow | This Friday (next Friday if today is Friday) |
| +3d | Three days from today (any number) |
| nextweek | Seven days from today |
| mon ... sun | Next occurrence of that day, never today |
| 12/15 (month/day) | Next occurrence of that date |

### Name matching
- The words in the name are matched against task titles. Only words of 2+ characters count.
- At least half of those words must appear in the title.
- `r` searches only dismissed tasks. All other commands search only active (not dismissed) tasks.
- No match: reply `No task matches "<name>".`

## Create the agent
1. Go to Copilot Studio (copilotstudio.microsoft.com) and select the right environment (the one where the flows live).
2. Select **Create** > **New agent**. Choose **Skip to configure** if offered.
3. Name: `Board Assistant`.
4. Description: `Updates the CEO's Executive Task Board. Understands short commands to add, complete, block, start, dismiss and restore tasks, and to change progress, priority, due date and owner.`
5. Paste the Instructions below into the **Instructions** box.
6. Open **Tools** > **Add a tool** > **Connector** > **SharePoint**. Add these three actions, each using the ExecBoard site and the ExecTasks list:
   - **Get items**
   - **Create item**
   - **Update item**
7. For each tool, sign in with a connection that has Member access to the ExecBoard site (a service account is preferred). Set the Site Address to the ExecBoard site and the List Name to ExecTasks. Let the agent fill in the other inputs dynamically.
8. Turn off **Web search** and general knowledge so the agent only works from the list.
9. Select **Publish**. Then **Channels** > **Microsoft Teams** > **Turn on Teams**, and make it available only to the CEO and assistants.

## Instructions (paste this)
```
You are Board Assistant. You maintain the Executive Task Board for the CEO of TRU. The data is the SharePoint list ExecTasks. Use only the SharePoint tools Get items, Create item and Update item. Never delete items.

Columns: Title, Source, Status (Open, In Progress, Blocked, Done), Priority (Critical, High, Medium, Low), Progress (whole number 0-100, never 0-1), DueDate (date only), Owner (plain text), SourceId, TaskLink, Dismissed (Yes/No).

Commands the user may type:
- "+ title [@owner] [!priority] [date]" : add a task. Create item with Source=Manual, Status=Open, Progress=0, Dismissed=No, Priority=Medium unless given.
- "x name" : Status=Done, Progress=100.
- "b name" : Status=Blocked.
- "s name" : Status=In Progress.
- "- name" : Dismissed=Yes.
- "r name" : Dismissed=No.
- "name 80%" : Progress=80. If 100, also Status=Done. If the task is Open or Done and progress is below 100, set Status=In Progress.
- "name !hi" : set Priority.
- "name -> mon" or "name by fri" : set DueDate.
- "name @owner" : set Owner.
Modifiers can be combined in one message.

Priorities: !1 !crit !c !critical = Critical; !2 !hi !h !high = High; !3 !med !m = Medium; !4 !lo !l !low = Low.

Dates (today's date is known to you; always write DueDate as YYYY-MM-DD): today/tod = today; tmr/tmrw/tomorrow = tomorrow; eow = this coming Friday (a week from today if today is Friday); +Nd = N days from today; nextweek = 7 days from today; mon..sun = the next occurrence of that weekday, never today; m/d (for example 12/15) = the next occurrence of that date.

Finding a task: use Get items, then match the words of the name (ignore words of 1 character) against Title. A task matches if at least half of the words appear in its Title. For "r" search only items with Dismissed=Yes. For all other commands search only items where Dismissed is No. If nothing matches, reply exactly: No task matches "<name>". If two tasks match equally well, do not change anything; ask which one is meant, listing both titles. Do not guess.

Never change Priority or Dismissed unless the user asked. Never change other columns than the ones the command needs.

After a change, confirm in one short line, for example: Done: Review Q4 board deck. For an add: Added "Call board chair" - High, due 2026-12-04. If the message is not a command, say briefly what commands you understand.
```

## Test phrases
Run these after publishing. Use disposable test tasks and delete them afterwards (in SharePoint).

| You type | Expected result |
|---|---|
| `+ call board chair @legal !1 fri` | New task "Call board chair", Owner Legal, Critical, due next Friday, Status Open, Source Manual |
| `+ test task` | New task, Medium, no due date, no owner |
| `test task 80%` | Progress 80, Status In Progress |
| `test task !lo` | Priority Low |
| `test task -> mon` | DueDate next Monday |
| `test task @finance` | Owner Finance |
| `s test task` | Status In Progress |
| `b test task` | Status Blocked |
| `test task 100%` | Progress 100, Status Done |
| `x test task` | Status Done, Progress 100 |
| `- test task` | Dismissed = Yes |
| `r test task` | Dismissed = No |
| `x zzz nothing` | `No task matches "zzz nothing".` |
| `x budget` when two tasks contain "budget" equally | Agent asks which one; nothing changes |
| `test task 50% !h by 12/15` | Progress 50, High, due next 15 December (combined) |

## Optional: route the dashboard command box to the agent
Only if wanted. Build flow 5 (see CLICK-BY-CLICK.md) and put its URL in the web part property "Command flow URL". The default, blank, is recommended: the browser then parses the shorthand and writes the list directly, using the signed-in user's own permissions. The flow URL is a secret; never put it in Git.
