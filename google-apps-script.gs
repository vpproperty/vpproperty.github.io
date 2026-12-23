/**
 * VPProperty (IQI ACE VP Group) — Database Rekod Pertanyaan di Google Drive + Notifikasi E-mel
 *
 * CARA KEMASKINI (KEKALKAN WEB APP URL YANG SAMA):
 * 1. Buka Apps Script anda, padam kod lama, tampal keseluruhan kod ini, dan klik Save (Ctrl+S).
 * 2. Pilih fungsi "testEmailNotification" di bar atas editor -> klik "Run":
 *    - Benarkan akses baharu (Authorize -> Advanced -> Go to ... (unsafe) -> Allow) supaya Google
 *      membenarkan penghantaran e-mel.
 *    - Semak peti masuk drnik.iqi@gmail.com untuk sahkan e-mel ujian masuk.
 * 3. Klik Deploy -> Manage deployments -> klik ikon pensel (Edit) di penjuru kanan atas:
 *    - Version: pilih "New version"
 *    - Klik "Deploy" (Web App URL kekal sama — tidak perlu ubah index.html!).
 */

var SHEET_NAME = 'Database_Leads';
var NOTIFY_EMAIL = 'drnik.iqi@gmail.com';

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

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatWaNumber(phone) {
  var digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.indexOf('0') === 0) {
    return '6' + digits;
  }
  return digits;
}

function sendEmailNotification(recordId, timestamp, data, sheetUrl) {
  if (!NOTIFY_EMAIL) return;

  var nama = data.nama || '-';
  var telefon = data.telefon || '-';
  var lokasi = data.lokasi || '-';
  var urusan = data.urusan || '-';
  var butiran = data.butiran || '-';
  var sumber = data.sumber || 'https://vpproperty.github.io/';
  var waDigits = formatWaNumber(telefon);
  var waReplyUrl = waDigits ? 'https://wa.me/' + waDigits : '';

  var subject = '[VPProperty Lead Baru • ' + recordId + '] ' + nama + ' — ' + urusan;

  var plainBody = [
    'Assalamualaikum Dr. Nik Mohd Izual,',
    '',
    'Satu pertanyaan baharu telah diterima daripada laman web VPProperty:',
    '',
    'ID Rekod : ' + recordId,
    'Tarikh   : ' + timestamp,
    'Nama     : ' + nama,
    'Telefon  : ' + telefon,
    'Lokasi   : ' + lokasi,
    'Urusan   : ' + urusan,
    'Butiran  : ' + butiran,
    'Sumber   : ' + sumber,
    '',
    waReplyUrl ? 'Balas WhatsApp: ' + waReplyUrl : '',
    sheetUrl ? 'Buka Database Google Sheets: ' + sheetUrl : ''
  ].filter(Boolean).join('\n');

  var waButtonHtml = waReplyUrl
    ? '<a href="' + waReplyUrl + '" style="display:inline-block;padding:11px 20px;background:#0e1f2f;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:600;font-size:14px;margin-right:10px;">Balas di WhatsApp</a>'
    : '';
  var sheetButtonHtml = sheetUrl
    ? '<a href="' + sheetUrl + '" style="display:inline-block;padding:11px 20px;background:#b88a44;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:600;font-size:14px;">Buka Database Excel/Sheets</a>'
    : '';

  var htmlBody =
    '<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e4ded3;border-radius:14px;overflow:hidden;background:#ffffff;">' +
      '<div style="background:#0e1f2f;color:#ffffff;padding:22px 26px;border-bottom:3px solid #b88a44;">' +
        '<div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#d7b273;font-weight:700;">VPProperty &bull; IQI ACE VP Group</div>' +
        '<h2 style="margin:6px 0 0;font-size:20px;font-weight:700;">Notifikasi Pertanyaan Baharu (' + escapeHtml(recordId) + ')</h2>' +
      '</div>' +
      '<div style="padding:24px 26px;color:#18232d;font-size:14px;line-height:1.6;">' +
        '<table style="width:100%;border-collapse:collapse;">' +
          '<tr><td style="padding:8px 0;color:#52616f;width:160px;font-weight:600;">Tarikh &amp; Masa</td><td style="padding:8px 0;">' + escapeHtml(timestamp) + '</td></tr>' +
          '<tr><td style="padding:8px 0;color:#52616f;font-weight:600;">Nama Penuh</td><td style="padding:8px 0;font-weight:700;">' + escapeHtml(nama) + '</td></tr>' +
          '<tr><td style="padding:8px 0;color:#52616f;font-weight:600;">No. WhatsApp / Tel</td><td style="padding:8px 0;font-weight:700;">' + escapeHtml(telefon) + '</td></tr>' +
          '<tr><td style="padding:8px 0;color:#52616f;font-weight:600;">Lokasi / Negeri</td><td style="padding:8px 0;">' + escapeHtml(lokasi) + '</td></tr>' +
          '<tr><td style="padding:8px 0;color:#52616f;font-weight:600;">Jenis Urusan</td><td style="padding:8px 0;color:#825b21;font-weight:700;">' + escapeHtml(urusan) + '</td></tr>' +
          '<tr><td style="padding:8px 0;color:#52616f;font-weight:600;vertical-align:top;">Butiran Pertanyaan</td><td style="padding:8px 0;white-space:pre-line;">' + escapeHtml(butiran) + '</td></tr>' +
        '</table>' +
        '<div style="margin-top:22px;padding-top:18px;border-top:1px solid #e4ded3;">' +
          waButtonHtml + sheetButtonHtml +
        '</div>' +
      '</div>' +
    '</div>';

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody,
    name: 'VPProperty Website Notification'
  });
}

function testEmailNotification() {
  var ssUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();
  var now = Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'dd/MM/yyyy HH:mm:ss');
  sendEmailNotification('VP-TEST', now, {
    nama: 'Ujian Sistem VPProperty',
    telefon: '010-771 5714',
    lokasi: 'Kuantan, Pahang',
    urusan: 'Semak harga pasaran / Jual rumah & tanah',
    butiran: 'Ini adalah e-mel ujian untuk mengesahkan notifikasi automatik VPProperty berfungsi dengan baik.',
    sumber: 'https://vpproperty.github.io/'
  }, ssUrl);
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

    try {
      var ssUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();
      sendEmailNotification(recordId, timestamp, data, ssUrl);
    } catch (mailErr) {
      // Jangan gagalkan simpanan rekod jika e-mel menghadapi ralat sementara
      Logger.log('Ralat notifikasi e-mel: ' + mailErr);
    }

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
