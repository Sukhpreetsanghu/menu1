# Sanghu Sweets – Digital Menu (HTML + Google Sheets + Vercel)

## 1. Google Sheet
1. Create a Google Sheet, import `Restaurant_Menu.csv` (File → Import → Replace spreadsheet). Rename the tab to `Restaurant_Menu`.
2. Columns: Item_ID, Item_Name, Category, Description, Price, Image_URL, Food_Type, Available, Bestseller, Display_Order.
3. Price format: `60` or `60 / 100` (numbers only, `/` between sizes). Put units like "Per Kg." in Description.
4. Owner-only editing: Share → add only the owner's Google account as **Editor**. Set General access to **Restricted**. Never publish the sheet or share an edit link.

## 2. Google Service Account (read-only)
1. console.cloud.google.com → new project → enable **Google Sheets API**.
2. IAM → Service Accounts → create one → Keys → Add key → JSON.
3. In the sheet, Share with the service account's `client_email` as **Viewer**.
4. From the JSON take `client_email` and `private_key` for the variables below.

## 3. GitHub
```
cd digital-menu && git init && git add . && git commit -m "Digital menu"
git branch -M main && git remote add origin https://github.com/YOU/digital-menu.git && git push -u origin main
```

## 4. Vercel
1. vercel.com → Add New → Project → import the repo (Framework: Other).
2. Settings → Environment Variables: `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` (paste the whole key, `\n` sequences are fine), `GOOGLE_SHEET_NAME=Restaurant_Menu`.
3. Deploy. Check `https://YOUR-URL/api/health` shows `{"ok":true}`.
4. Local: `npm i -g vercel && npm i && cp .env.example .env.local` (fill in) `&& vercel dev`.

## 5. QR code
Open any free QR generator (e.g. qr-code-generator.com or `npx qrcode "https://YOUR-URL" -o qr.png`), enter the production URL, download as PNG/SVG at high resolution, print and place on tables. Use a custom domain so the QR never changes.

## Updating the menu
Edit the sheet: change a price, set `Available` to FALSE to hide, delete a row to remove, change `Display_Order` to reorder, use a new Category name to add a category. The site updates within about 45 seconds, with no redeploy.
