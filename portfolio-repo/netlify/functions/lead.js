/* Netlify Function: принимает заявку с лендинга и пишет её в Google-таблицу.
   Секрет и адрес Apps Script хранятся в переменных окружения Netlify. */

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  var url = process.env.SHEET_WEB_APP_URL;
  var secret = process.env.SHEET_SECRET;
  if (!url || !secret) {
    return { statusCode: 500, body: 'not configured' };
  }

  var data = {};
  try {
    data = JSON.parse(event.body || '{}');
  } catch (error) {
    return { statusCode: 400, body: 'bad request' };
  }

  var body = new URLSearchParams({
    secret: secret,
    name: String(data.name || ''),
    contact: String(data.contact || ''),
    question: String(data.question || ''),
    format: String(data.format || ''),
    source: 'лендинг'
  }).toString();

  try {
    var response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    });
    var text = (await response.text()).trim();
    if (!response.ok || text !== 'ok') {
      return { statusCode: 502, body: 'sheet error' };
    }
    return { statusCode: 200, body: 'ok' };
  } catch (error) {
    return { statusCode: 502, body: 'upstream error' };
  }
};
