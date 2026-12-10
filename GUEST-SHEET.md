# Recording guest names in a Google Sheet (and Excel)

Guests type their name on the invite's cover before tapping **Tap to open**. Each name is sent to a
Google Sheet, which you can download as an Excel file any time.

**The sheet ("Guests" tab):** one row per guest and invite link.

| Name | Invite link | First opened | Last opened | Times opened | Device |
|---|---|---|---|---|---|
| Priya Ramesh | reception | 12 Dec 2026, 8:14 pm | 13 Dec 2026, 9:02 am | 3 | Phone |

If the same person opens it again, their row is updated (last opened, times opened) instead of a new
row being added.

## One-time setup (about 5 minutes)

1. Create a new, empty Google Sheet at **https://sheets.new**, e.g. "Gopika & Harish – Guests".
   Don't type any headers; the script adds them.
2. In the sheet: **Extensions → Apps Script**.
3. Delete the sample code, paste the whole of **`tools/guest-log-apps-script.gs`**, and click **Save** (💾).
4. Click **Deploy → New deployment**.
   - Click the ⚙️ next to "Select type" and choose **Web app**.
   - **Description:** `invite guest log`
   - **Execute as:** **Me**
   - **Who has access:** **Anyone**
   - Click **Deploy**. Google asks you to authorise it: choose your account → **Advanced** →
     **Go to … (unsafe)** → **Allow**. ("Unsafe" only means Google hasn't reviewed your own script.)
5. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfy…/exec`.
6. Paste it into **`site/config.js`**:
   ```js
   guestLog: { endpoint: 'https://script.google.com/macros/s/AKfy…/exec' },
   ```
7. Commit and push. Vercel redeploys by itself:
   ```bash
   git add site/config.js && git commit -m "Connect the guest sheet" && git push
   ```
8. Test: open the invite, type a name, tap **Tap to open**. A row appears in the sheet within a few seconds.

Or just send Claude the Web app URL, and it'll do steps 6–8.

## Downloading as Excel

In the Google Sheet: **File → Download → Microsoft Excel (.xlsx)**.

## Good to know

- **Opening the invite never waits for the sheet.** If the internet is slow or the sheet is down, the
  guest still sees the invite straight away; only that visit's row may be missing.
- **Until the sheet is connected**, names are only kept in each guest's own browser (nothing is lost
  on their side, but you won't see them).
- The script **only writes** to the sheet. It never sends the guest list back to anyone, so
  guests can't see each other's names.
- A hidden anti-bot field and a limit of 60 entries a minute keep junk out.
- **Changing the script later:** Apps Script → **Deploy → Manage deployments → ✏️ Edit →
  Version: New version → Deploy**. Editing the existing deployment keeps the same URL.
