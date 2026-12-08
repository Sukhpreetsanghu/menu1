const { google } = require('googleapis');
module.exports = async (req, res) => {
  try {
    const key = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');
    const auth = new google.auth.JWT(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL, null, key,
      ['https://www.googleapis.com/auth/spreadsheets.readonly']);
    await google.sheets({ version: 'v4', auth }).spreadsheets.get({
      spreadsheetId: process.env.GOOGLE_SHEET_ID, fields: 'spreadsheetId' });
    res.status(200).json({ ok: true, sheets: 'connected' });
  } catch (e) {
    res.status(500).json({ ok: false, sheets: 'error' });
  }
};
