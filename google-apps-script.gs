/**
 * VPProperty (IQI ACE VP Group) — Database Rekod Pertanyaan di Google Drive (Google Sheets / Excel)
 *
 * NOTA PENTING JIKA FAIL ASAL ANDA ADALAH .XLSX DI GOOGLE DRIVE:
 * - Buka fail Excel tersebut di Google Drive -> klik menu File -> "Save as Google Sheets".
 * - Gunakan fail Google Sheets itu sebagai database aktif (boleh muat turun semula ke .xlsx bila-bila masa).
 *
 * CARA PASANG (2 MINIT):
 * 1. Buka fail Google Sheets database anda di Google Drive (atau cipta baharu di https://sheets.new).
 * 2. Klik menu: Extensions -> Apps Script.
 * 3. Padam semua kod asal, tampal kod ini, dan klik Save (ikon disket / Ctrl+S).
 * 4. Klik Deploy -> New deployment -> pilih Type: "Web app":
 *    - Description: VPProperty Leads Database
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Klik Deploy -> Authorize access (pilih akaun Google anda -> Advanced -> Go to ... -> Allow).
 * 6. Salin Web App URL (https://script.google.com/macros/s/.../exec) dan masukkan ke atribut
 *    data-sheet-webhook="..." pada <form id="contact-form"> di index.html.
 */

var SHEET_NAME = 'Database_Leads';

function getOrCreateLeadSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.setName(SHEET_NAME);
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }

  if (sheet.getLastRow() === 0) {
    var headers = [
      'ID Rekod',
      'Tarikh & Masa',
      'Nama Penuh',
      'No. WhatsApp / Telefon',
      'Lokasi Hartanah / Negeri',
      'Jenis Urusan',
      'Butiran Pertanyaan',
      'Status Susulan',
      'Catatan Ejen',
      'Sumber Laman'
    ];
    sheet.appendRow(headers);

    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#0e1f2f');
    headerRange.setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, headers.length);
  }

  return sheet;
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', service: 'VPProperty Lead Database Active' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sheet = getOrCreateLeadSheet();

    var data = {};
    if (e && e.parameter && Object.keys(e.parameter).length > 0) {
      data = e.parameter;
    } else if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    }

    var nextNumber = Math.max(sheet.getLastRow(), 1);
    var recordId = 'VP-' + Utilities.formatString('%04d', nextNumber);
    var timestamp = data.tarikh || Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'dd/MM/yyyy HH:mm:ss');

    sheet.appendRow([
      recordId,
      timestamp,
      data.nama || '',
      "'" + (data.telefon || ''),
      data.lokasi || '-',
      data.urusan || '',
      data.butiran || '',
      'Baru',
      '',
      data.sumber || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok', id: recordId }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
