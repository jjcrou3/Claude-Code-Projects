# Click by click

Detailed steps for the whole build. Placeholders in angle brackets (for example `<tenant>`) are your own values. Keep real addresses out of Git.

Contents: A. Quick demo - B. Site - C. Lists - D. Web part - E. Flows - F. Agent

## A. Quick demo (no setup)
1. Open `dashboard/index.html` in a browser (double-click it).
2. You see sample tasks. Changes are saved only in this browser (localStorage). Clearing browser data resets it.

## B. Create the site
1. Go to `https://<tenant>.sharepoint.com` and select **+ Create site**.
2. Choose **Team site** (recommended). A Communication site also works.
3. Name: `ExecBoard`. Address: `ExecBoard`.
4. Privacy: **Private**. Select **Next**.
5. Add the CEO and assistants as **Members**. Select **Finish**.
6. The site address is `https://<tenant>.sharepoint.com/sites/ExecBoard`.

### Enable the site app catalog
The web part is deployed to this site only, which needs a site collection app catalog. A SharePoint admin must do this:
1. Install the module once: `Install-Module Microsoft.Online.SharePoint.PowerShell`.
2. Connect: `Connect-SPOService -Url https://<tenant>-admin.sharepoint.com`.
3. Run: `Add-SPOSiteCollectionAppCatalog -Site https://<tenant>.sharepoint.com/sites/ExecBoard`.
4. Open the site, **Site contents**; a library **Apps for SharePoint** now exists (may take a few minutes).

Alternative: upload the package to the tenant app catalog instead (IT decision; it then deploys tenant-wide).

## C. Create the lists
Read [LISTS.md](LISTS.md) first. Use exactly the internal names.

### ExecTasks
1. On the site select **+ New** > **List** > **Blank list**. Name `ExecTasks`. Select **Create**.
2. Title already exists.
3. Add each column with **+ Add column** (or **Add column** at the end of the header row):
   1. **Source**: Choice. Name `Source`. Choices (one per line): Email, Teams, Planner, Calendar, Manual. Default value: Manual. Save.
   2. **Status**: Choice. Name `Status`. Choices: Open, In Progress, Blocked, Done. Default Open.
   3. **Priority**: Choice. Name `Priority`. Choices: Critical, High, Medium, Low. Default Medium.
   4. **Progress**: Number. Name `Progress`. Open **More options**: minimum 0, maximum 100, decimal places 0, default 0. Leave **Show as percentage** **off**.
   5. **DueDate**: Date and time. Name `DueDate`. In More options set **Display format: Date only**.
   6. **Owner**: Single line of text. Name `Owner`. (Not a Person column.)
   7. **SourceId**: Single line of text. Name `SourceId`.
   8. **TaskLink**: Hyperlink. Name `TaskLink`.
   9. **Dismissed**: Yes/No. Name `Dismissed`. Default value **No**.
4. Index: gear icon > **List settings** > **Indexed columns** > **Create a new index**. Pick `SourceId`, create. Repeat for `Modified`.
5. Optional: rename display names only now, after creation.

### ExecMeetings
1. **+ New** > **List** > **Blank list**. Name `ExecMeetings`.
2. Add columns:
   1. **Start**: Date and time, include time.
   2. **End**: Date and time, include time.
   3. **Prep**: Number, min 0, max 100, default 0.
   4. **MeetingLink**: Hyperlink.
   5. **EventId**: Single line of text.
3. Index `EventId` and `Start` as above.

Check permissions: List settings > **Permissions for this list**. It should say it inherits from the parent site.

## D. Deploy the web part
1. Get `tru-exec-board.sppkg` from the developer (see GITHUB-SETUP.md section 5).
2. On the ExecBoard site open **Site contents** > **Apps for SharePoint**.
3. Select **Upload** and choose the file.
4. In the dialog that appears select **Deploy** (trust). If it asks to enable the app, confirm.
5. Go to **Site contents** > **+ New** > **App**. Find **TRU Executive Task Board** (or the app name shown) and select **Add**. Wait until it shows as installed.
6. Go to **+ New** > **Page**. Choose a blank template. Title: `Board`.
7. Select the **+** in the page body, search for **TRU Executive Task Board**, and add it.
8. Select the web part, then the pencil (**Edit web part**). In the property pane set:
   - **Mode**: SharePoint
   - **Tasks list**: ExecTasks
   - **Meetings list**: ExecMeetings
   - **Site URL**: leave blank (it uses the current site)
   - **Command flow URL**: leave blank
9. Select **Publish** on the page.
10. Check: the board shows "Live". Add a row in ExecTasks; it appears within about 30 seconds.

## E. Flows
Open `https://make.powerautomate.com`, choose the correct environment (top right). Use **+ Create** > **Instant cloud flow** or **Automated cloud flow** or **Scheduled cloud flow** as stated. When a connector asks you to sign in, use the agreed service account. After building each flow, open **...** > **Share** (or **Edit** under owners) and add a second owner. Where an expression is needed, use the **Expression** tab in the dynamic content picker.

### Flow 1: ExecBoard – Flagged email
1. **+ Create** > **Automated cloud flow**. Name: `ExecBoard – Flagged email`. Trigger: **When an email is flagged (V3)** (Office 365 Outlook). Select **Create**.
2. In the trigger, set the mailbox if the action offers it (for a delegate or shared mailbox, set it in the trigger's advanced options).
3. **+ New step** > **Get items** (SharePoint).
   - Site Address: ExecBoard. List Name: ExecTasks.
   - Filter Query: `SourceId eq '` then the dynamic content **Message Id**, then `'` (so it reads SourceId eq '<message id>').
   - Top Count: 1.
4. **+ New step** > **Condition**. Left: expression `length(outputs('Get_items')?['body/value'])` (use the actual step name), **is equal to**, `0`.
5. In **If yes** add **Create item** (SharePoint). Site Address ExecBoard, List Name ExecTasks:
   - Title: **Subject**
   - Source Value: `Email`
   - Status Value: `Open`
   - Priority Value: expression `if(equals(triggerOutputs()?['body/importance'],'high'),'High','Medium')` (the importance field name can differ; check the trigger output in a test run)
   - Progress: `0`
   - SourceId: **Message Id**
   - TaskLink: the message's web link (dynamic content **Web Link**)
   - Owner: leave blank
6. **If no**: leave empty (the task already exists).
7. **Save**. Test: flag an email, then check the run history and ExecTasks. Flag it again to prove no duplicate.

Notes: the trigger fires only for new flags. Un-flagging or completing a flag does not change the task. Optional second flow or branch: trigger when flag status changes to completed, look up by SourceId and set Status to Done.

### Flow 2: ExecBoard – Teams message
1. **+ Create** > **Instant cloud flow**. Name: `ExecBoard – Teams message`. Trigger: **For a selected message** (Microsoft Teams). Select **Create**.
2. **+ New step** > **Html to text** (Content) with Content = the message body (dynamic content **Message body content**).
3. **Get items** (SharePoint): ExecBoard, ExecTasks, Filter Query `SourceId eq '<Message id>'`, Top Count 1.
4. **Condition**: `length(outputs('Get_items')?['body/value'])` equals 0.
5. If yes, **Create item**: Title = expression `substring(outputs('Html_to_text')?['body'],0,min(120,length(outputs('Html_to_text')?['body'])))` (adjust the step name); Source `Teams`; Status `Open`; Priority `Medium`; Progress `0`; SourceId = Message id; TaskLink = **Message link**.
6. If no, **Update item**: ID = `first(outputs('Get_items')?['body/value'])?['ID']`; Title as above; keep SourceId; leave Priority and Dismissed untouched (required fields: reuse the existing values from Get items).
7. **Save**.
8. Use it: in Teams, hover a message, **...** > **More actions** > **Add to Exec Board** (the first time it may ask you to allow the connection).

### Flow 3: ExecBoard – Planner sync
1. **+ Create** > **Scheduled cloud flow**. Name: `ExecBoard – Planner sync`. Repeat every **15 minutes**. Select **Create**.
2. **+ New step** > **List my tasks** (Planner). Or **List tasks** and pick one plan.
3. Select **Apply to each** over the task list (**value**).
4. Inside: **Get items** (SharePoint): ExecBoard, ExecTasks, Filter Query `SourceId eq '<Id>'` (the Planner task id), Top Count 1.
5. **Condition**: `length(outputs('Get_items')?['body/value'])` equals 0.
6. If yes, **Create item**: Title = task title; Source `Planner`; Progress = **Percent complete**; Status = expression `if(equals(items('Apply_to_each')?['percentComplete'],100),'Done',if(equals(items('Apply_to_each')?['percentComplete'],50),'In Progress','Open'))`; DueDate = **Due date time**; SourceId = task Id; Priority `Medium`; TaskLink = the link format copied from Planner (open a task in Planner, **...** > **Copy link to task**, and use that format; do not invent one).
7. If no, **Update item**: ID of the found item; set Title, Source, Progress, Status and DueDate as above. Do **not** set Priority or Dismissed (the CEO sets them on the board). If the action insists on a value, choose the existing value from Get items.
8. **Save** and test with a Planner task at 0%, 50% and 100%.

### Flow 4: ExecBoard – Calendar
1. **+ Create** > **Scheduled cloud flow**. Name: `ExecBoard – Calendar`. Repeat every **1 day**, start time **06:00** (set the time zone). Optionally also run hourly instead.
2. **Get calendar view of events (V3)** (Office 365 Outlook). Calendar id: the calendar. Start Time: expression `startOfDay(utcNow())`. End Time: expression `addDays(startOfDay(utcNow()),1)`. (Adjust for local time zone if meetings near midnight are missed.)
3. **Apply to each** over the events (**value**).
4. Inside: **Get items** (SharePoint): ExecBoard, ExecMeetings, Filter Query `EventId eq '<Id>'`, Top Count 1.
5. **Condition**: length equals 0.
6. If yes, **Create item**: Title = **Subject**; Start = **Start time**; End = **End time**; EventId = **Id**; MeetingLink = **Web link**; Prep `0`. UTC is fine; the dashboard converts to local time.
7. If no, **Update item**: Title, Start, End, MeetingLink. Do **not** set Prep.
8. Optional cleanup: a second step after the loop that gets ExecMeetings items with Filter Query `Start lt '<7 days ago, as ISO>'` and uses **Delete item** in an Apply to each.
9. **Save** and **Test** > **Manually**.

### Flow 5 (optional): ExecBoard – Command
Only needed to route typed shorthand to the agent instead of the browser. The recommended default is to skip this flow and leave **Command flow URL** blank; the browser then parses the shorthand and writes the list with the signed-in user's own permissions.
1. **+ Create** > **Instant cloud flow**. Trigger: **When an HTTP request is received**.
2. Request Body JSON Schema: `{"type":"object","properties":{"text":{"type":"string"}}}`.
3. Add an action that sends `text` to the Board Assistant agent (Copilot Studio connector action **Execute Agent and wait**, or the equivalent in your tenant).
4. **Save**. The trigger now shows an **HTTP POST URL**.
5. WARNING: this URL is a secret. Anyone with it can post commands. Never commit it to Git, never paste it in email or chat. Store it only in the web part property **Command flow URL**.

### After all flows
1. Ask IT to confirm the DLP policy puts SharePoint, Office 365 Outlook, Microsoft Teams and Planner in the same group.
2. Confirm every flow has a service account owner or a second owner.
3. Check **Run history** daily during the first week.

## F. Agent
Follow [AGENT.md](AGENT.md).
