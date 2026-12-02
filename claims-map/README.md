# Claims Map

An interactive US map of claims for the Underwriting and Risk Management teams: where we have had claims, which loss types, and how much was incurred.

The data is the Power BI **"Claims Summary with Lat and Long"** table (ClaimNo, TotalIncurred, LossDate, LossType (groups), LossType, PolicyNumber, InsuredPolicyName, BuildingLatitude, BuildingLongitude, Deductible, …). It changes daily or weekly, so the map must pick up new claims without anyone exporting files by hand.

There are two ways to do this. **Start with Option A.** Use Option B if the Power BI visual can't do something the stakeholders need.

---

## Option A – build the map inside Power BI (recommended)

The report's dataset already refreshes on a schedule. A map visual added to the same report updates whenever the dataset does. You need no new hosting, no new security setup and no flows, and everyone who can see the report can see the map.

1. Open the report in **Power BI Desktop** (or *Edit* in the service). Add a new page called **Claims Map**.
2. In the data pane, select **BuildingLatitude** and set *Column tools → Data category* to **Latitude**, and *Summarization* to **Don't summarize**. Do the same for **BuildingLongitude** with the data category **Longitude**.
3. Add an **Azure Maps** visual. If it is missing or greyed out, a Power BI admin has to turn on *Use Azure Maps visual* in the Admin portal → Tenant settings.
4. Fill the visual's fields:
   | Field well | Column |
   |---|---|
   | Latitude | BuildingLatitude |
   | Longitude | BuildingLongitude |
   | Legend | LossType (groups) |
   | Size | TotalIncurred (Sum) |
   | Tooltips | ClaimNo, InsuredPolicyName, PolicyNumber, LossDate, LossType, Deductible, TotalTIV, LineOfBusiness |
5. *Format visual*:
   - **Heat map layer: On.** Set the radius to about 15–20 px. Under *Weight*, use TotalIncurred to show where the dollars are, or leave it unweighted to show claim frequency.
   - **Bubble layer: On**, so users can still hover over individual claims when zoomed in. Some teams prefer one layer on and the other off; try both with the stakeholders.
   - **Map settings → Style:** *Grayscale light* keeps the claims readable.
6. Add **slicers** beside the map: **LossDate** (between), **LossType (groups)** (tile or dropdown), **LineOfBusiness**, and optionally **TotalIncurred** (greater than or equal to) and **InsuredPolicyName** (search).
7. Add a table or bar chart of **state or city by Count of ClaimNo and Sum of TotalIncurred**. It cross-filters with the map and gives a readable view for people who don't use the map.
8. Publish. Make sure the dataset has a **scheduled refresh**: *Workspace → dataset → Settings → Scheduled refresh*. The map refreshes on the same schedule.
9. Share the report or an app with the Underwriting and Risk Management groups. It can also be pinned as a **Teams tab** or embedded on a **SharePoint page** with the Power BI web part. Both keep Power BI's security and refresh.

Notes:
- The Azure Maps visual plots up to about 30,000 points. If you have more claims, add a date slicer default such as the last 10 years.
- The *ArcGIS for Power BI* visual is an alternative with richer heat maps and reference layers, such as FEMA flood zones and hurricane tracks. Some of those features need an ArcGIS licence.

---

## Option B – the standalone map in this folder (`index.html`)

Use this if you need features the Power BI visual lacks, such as the custom side panels or a page outside Power BI. It is a single page with all libraries bundled in `vendor/`, so nothing loads from a CDN. The only outside service it calls is Azure Maps, for the background map.

**What it does**
- **Heat map** of claim density, or of incurred dollars (*Heat by → Total incurred*).
- **Claims** view: each claim is a dot coloured by loss-type group, clustered when zoomed out. Click a dot for claim details.
- **Locations** view: one circle per building, with the circle's area showing total incurred. Click it for that building's claim history.
- Filters: loss-type chips, loss-date range, minimum incurred, line of business, and search by insured, policy or claim number.
- Side panel: claim count, total and average incurred, number of locations, totals by loss type and by state, and the top 15 buildings by incurred. Click a state or building to zoom to it.
- Rows without a usable latitude/longitude are counted and reported rather than silently dropped.

**Trying it:** download **`claims-map.html`** (a single file with every library built in), open it in Edge or Chrome, and drag the CSV onto it. Don't use `index.html` on its own: it is the editable source and needs the `vendor/` folder beside it. To get the CSV in Power BI, open the table visual's *⋯ → Export data → Summarized data → .csv*. The file is read in the browser and never uploaded. *Show sample data* displays made-up claims.

### Background map (Azure Maps)

Without a key the map shows US state outlines only, and everything else still works. For a street, grey or satellite background, use an **Azure Maps** key:

1. Azure portal → your **Azure Maps account** → **Authentication** → copy the **Primary key**.
2. In the map, click **Map key…**, paste the key and click **Save**. Then pick a **Basemap**: *light grey* (best for reading claims), *road*, or *satellite* (useful for looking at a building).

The key is saved only in that browser (`localStorage`) and is sent only to `atlas.microsoft.com`. Each person who uses the downloaded file enters it once. For a hosted copy, an administrator can set `CONFIG.azureMapsKey` in that deployment instead. **Never commit a key to this repository.**

Keep the key from being misused:
- Use a dedicated Azure Maps account for this map.
- Set a cost alert on it.
- Rotate the key if it leaks (Authentication → Regenerate).

Once the map is hosted, switch to Microsoft Entra ID sign-in, or add a CORS rule limited to the hosting site, so no shared key is needed at all.

Usage is billed per 1,000 tile requests, and the free monthly allowance easily covers a small team. Check current Azure Maps pricing for your subscription.

### Keeping it up to date automatically

The page reads its data from a URL every time it opens, and again every `CONFIG.refreshMinutes` minutes (default 60) while it stays open. Keeping the map current therefore just means keeping one file current. A scheduled **Power Automate** flow does this:

1. **Trigger:** *Recurrence*, daily or weekly, set to run **after** the dataset's scheduled refresh.
2. **Action:** *Power BI → Run a query against a dataset*. Pick the workspace and the Claims dataset, then use this query (replace `Claims` with the real table name):
   ```dax
   EVALUATE
   SELECTCOLUMNS (
       Claims,
       "ClaimNo", Claims[ClaimNo],
       "TotalIncurred", Claims[TotalIncurred],
       "LossDate", Claims[LossDate],
       "LossType (groups)", Claims[LossType (groups)],
       "LossType", Claims[LossType],
       "PolicyNumber", Claims[PolicyNumber],
       "InsuredPolicyName", Claims[InsuredPolicyName],
       "BuildingLatitude", Claims[BuildingLatitude],
       "BuildingLongitude", Claims[BuildingLongitude],
       "Deductible", Claims[Deductible],
       "TotalTIV", Claims[TotalTIV],
       "LineOfBusiness", Claims[LineOfBusiness]
   )
   ```
   If `LossType (groups)` is a Power BI *group* rather than a real column, reference it by its name in the model. The page also accepts `Table[Column]` style names, so plain `EVALUATE Claims` works too.
3. **Action:** *SharePoint → Create file* (set *Overwrite* to *Yes* if it is offered; otherwise use *Update file*). Choose the site and a folder such as `Shared Documents/ClaimsMap`, name the file `claims.json`, and set the content to the query action's **First table rows** output.
4. In `index.html`, set `CONFIG.dataUrl` to that file's site-relative path, for example `"/sites/Underwriting/Shared Documents/ClaimsMap/claims.json"`. You can also append `?data=<path>` to the page address.

Every scheduled run then overwrites `claims.json`, and everyone who opens the map sees the new claims. The header shows the claim count, the latest loss date in the data, and when it was loaded, so users can tell how fresh the data is.

Limits: the query action returns at most 100,000 rows (1,000,000 values) per run, which is plenty for this table. The flow's account needs *Build* permission on the dataset.

### Hosting the page

The page has to be served from the **same SharePoint site** as `claims.json`. That way the browser reuses the user's sign-in and no credentials are stored anywhere. SharePoint doesn't render `.html` files straight from a document library; it downloads them. Two options that work:
- **SharePoint Framework web part.** Wrap the page the same way the Executive Task Board is wrapped in `../spfx/`, then add it to a SharePoint page or a Teams tab. This fits best with how this repository already ships.
- **Embed** the page from any internal web host, provided the data URL is reachable from that host with the users' credentials.

Data rules: never commit real claims exports (CSV or JSON) to this repository. The page doesn't need them; they live in SharePoint.

### Files

| Path | What it is |
|---|---|
| `claims-map.html` | **The file to open and share.** Generated from `index.html` with all libraries inlined; rebuild with `node claims-map/build-standalone.js` after any edit. |
| `build-standalone.js` | Builds `claims-map.html`. |
| `index.html` | The editable source. Settings are in the `CONFIG` block at the top of the script; column-name matching is in `FIELDS`. |
| `vendor/` | Leaflet 1.9.4, Leaflet.heat 0.2.0, Leaflet.markercluster 1.5.3, and simplified US state outlines from us-atlas (US Census Bureau). Their licences are included. |
