/**
 * VPProperty (IQI ACE VP Group) — Google Apps Script untuk Simpan Rekod Borang ke Google Sheets (Export Excel .xlsx)
 *
 * CARA PASANG (2 MINIT):
 * 1. Buka Google Sheets baharu (sheets.new) dan namakan contoh: "VPProperty Leads".
 * 2. Klik menu: Extensions -> Apps Script.
 * 3. Padam kod asal dan tampal keseluruhan kod di bawah, kemudian klik Save.
 * 4. Klik Deploy -> New deployment -> pilih Type: "Web app":
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Klik Deploy, benarkan akses (Authorize), dan salin Web App URL (https://script.google.com/macros/s/.../exec).
 * 6. Tampal URL tersebut ke dalam atribut data-sheet-webhook="..." pada <form id="contact-form"> di index.html.
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Cipta tajuk lajur secara automatik jika helaian masih kosong
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Tarikh & Masa',
        'Nama Penuh',
        'No. WhatsApp / Telefon',
        'Lokasi Hartanah / Negeri',
        'Jenis Urusan',
        'Butiran Pertanyaan',
        'Sumber Laman'
      ]);
      sheet.getRange(1, 1, 1, 7).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    var data = {};
    if (e && e.parameter && Object.keys(e.parameter).length > 0) {
      data = e.parameter;
    } else if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    }

    var timestamp = data.tarikh || Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'dd/MM/yyyy HH:mm:ss');

    sheet.appendRow([
      timestamp,
      data.nama || '',
      "'" + (data.telefon || ''),
      data.lokasi || '-',
      data.urusan || '',
      data.butiran || '',
      data.sumber || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
