// ====== إعداداتك ======
const SPREADSHEET_ID = "PUT_SPREADSHEET_ID_HERE";
const SHEET_NAME = "Sheet1";
const SECRET_TOKEN = "PUT_SECRET_TOKEN_HERE";

// أعمدة الشيت (تأكد أنها موجودة بالترتيب أو اتركه يضيف صفوف بدون هيدر)
const COLUMNS = ["Timestamp", "SourceType", "Value", "Notes", "Client"];

// ====== Web App Endpoint ======
function doPost(e) {
  try {
    const body = JSON.parse(e.postData && e.postData.contents ? e.postData.contents : "{}");

    if (!body.token || body.token !== SECRET_TOKEN) {
      return json_({ ok: false, error: "Unauthorized: invalid token" }, 401);
    }

    const timestamp = body.timestamp || new Date().toISOString();
    const sourceType = body.sourceType || "";
    const value = body.value || "";
    const notes = body.notes || "";
    const client = body.client || "";

    if (!value) {
      return json_({ ok: false, error: "Value is required" }, 400);
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    // (اختياري) إذا الورقة فارغة أضف هيدر
    if (sheet.getLastRow() === 0 && COLUMNS.length) {
      sheet.appendRow(COLUMNS);
    }

    sheet.appendRow([timestamp, sourceType, value, notes, client]);

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) }, 500);
  }
}

function json_(obj, code) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
