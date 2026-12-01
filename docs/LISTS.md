# SharePoint lists

The dashboard, flows and agent use the **internal names** below literally. Create each column with exactly this name, with no spaces, first. After it exists you may change the display name if you like (Column settings > Edit > Name). Never rename the internal name; SharePoint cannot do this after creation, so a typo means deleting and recreating the column.

Create both lists on the private **ExecBoard** site. Names: `ExecTasks` and `ExecMeetings` (the dashboard looks them up by these titles).

## ExecTasks

| Internal name | Type | Settings |
|---|---|---|
| Title | Single line of text | Built-in. Holds the task name. |
| Source | Choice | Email, Teams, Planner, Calendar, Manual. Default **Manual**. |
| Status | Choice | Open, In Progress, Blocked, Done. Default **Open**. |
| Priority | Choice | Critical, High, Medium, Low. Default **Medium**. |
| Progress | Number | Minimum 0, maximum 100, 0 decimal places, default 0. |
| DueDate | Date and time | Date only (not date and time). |
| Owner | Single line of text | Plain text, **not** a Person column. The dashboard writes text such as "Legal". |
| SourceId | Single line of text | **Indexed.** De-duplication key: Outlook message id, Teams message id or Planner task id. |
| TaskLink | Hyperlink | Format as Hyperlink, not Picture. Link back to the email, message or Planner task. |
| Dismissed | Yes/No | Default **No**. |

WARNING on Progress: do **not** tick "Show as percentage". That stores values from 0 to 1 (so 80% is saved as 0.8) and the progress bars will break. Progress must store whole numbers 0 to 100.

## ExecMeetings

| Internal name | Type | Settings |
|---|---|---|
| Title | Single line of text | Built-in. Meeting subject. |
| Start | Date and time | Include time. |
| End | Date and time | Include time. |
| Prep | Number | Minimum 0, maximum 100, default 0. Prep progress bar. |
| MeetingLink | Hyperlink | Link to the calendar event. |
| EventId | Single line of text | **Indexed.** De-duplication key: the Outlook event id. |

Times are stored in UTC. The dashboard converts them to the viewer's local time.

## Indexes
Index these columns (List settings > Indexed columns > Create a new index):
- ExecTasks: **SourceId** (required), **Modified** (recommended; the dashboard sorts by it)
- ExecMeetings: **EventId** (required), **Start** (recommended; the dashboard sorts by it)

## Permissions
Do not break inheritance. Both lists inherit from the private ExecBoard site, where the CEO and assistants are **Members**. Anyone who can edit the lists can also change tasks from the dashboard.

## Checks
1. Add a test row in ExecTasks. Source, Status and Priority should show their defaults.
2. Type 80 into Progress. It must show 80, not 80%.
3. Type text into Owner. It must accept plain text.
4. Delete the test row.
