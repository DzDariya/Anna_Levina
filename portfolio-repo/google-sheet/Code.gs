/* Google Apps Script: приём заявок с лендинга в Google-таблицу.

   Как использовать:
   1. Создайте Google-таблицу.
   2. Расширения → Apps Script, вставьте этот код.
   3. Замените СЕКРЕТ ниже на свою случайную строку.
   4. Сохраните, Развернуть → Новое развёртывание → Веб-приложение.
      Выполнять как: я. Доступ: у всех.
   5. Скопируйте адрес веб-приложения в js/config.js → sheetUrl.
      Тот же СЕКРЕТ укажите в js/config.js → sheetSecret.
*/

var SHEET_NAME = 'Заявки';
var SPREADSHEET_ID = '1snVEmKxf96rbPg_pRGbkJ1Umfxv0_CCCqyROKgAFUko';
var SECRET = 'ЗАМЕНИТЕ_НА_СВОЙ_СЕКРЕТ';

function doPost(e) {
  var params = e && e.parameter ? e.parameter : {};

  if (params.secret !== SECRET) {
    return ContentService.createTextOutput('forbidden');
  }

  var book = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = book.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Дата и время', 'Имя', 'Способ связи', 'Формат', 'Вопрос', 'Источник']);
  }

  sheet.appendRow([
    new Date(),
    params.name || '',
    params.contact || '',
    params.format || '',
    params.question || '',
    params.source || 'лендинг'
  ]);

  return ContentService.createTextOutput('ok');
}
