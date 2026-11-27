# Портфолио Анны Левиной — GitHub + Netlify

Этот репозиторий готов к публикации: статический сайт и серверная функция для заявок.

## Структура

- `site/` — сайт: `index.html`, `css`, `js`, `assets`.
- `netlify/functions/lead.js` — функция, которая пересылает заявку в Google-таблицу.
- `netlify.toml` — настройки Netlify: publish `site`, functions `netlify/functions`.
- `google-sheet/Code.gs` — скрипт Apps Script, который добавляет строки в таблицу.

Секретов в репозитории нет. В `site/js/config.js` указан только относительный адрес функции `/.netlify/functions/lead`.

## Порядок публикации

1. Создайте репозиторий на GitHub и загрузите **содержимое этой папки** (`portfolio-repo`), не весь проект.
2. Зайдите на https://app.netlify.com → **Add new site → Import an existing project** → выберите GitHub-репозиторий.
3. Netlify сам прочитает `netlify.toml`. Проверьте:
   - Build command — пустой;
   - Publish directory — `site`;
   - Functions directory — `netlify/functions`.
4. В Netlify: **Site settings → Environment variables** добавьте:
   - `SHEET_WEB_APP_URL` — адрес веб-приложения Apps Script (заканчивается на `/exec`);
   - `SHEET_SECRET` — тот же секрет, что в `google-sheet/Code.gs`.
5. Нажмите **Deploy site**. После сборки откроется адрес вида `https://<name>.netlify.app`.
6. Проверьте форму на живом сайте: заявка должна появиться в Google-таблице.
7. При желании подключите свой домен в **Domain settings**.

## Важно

- Не добавляйте в репозиторий `.env`, ключи Proxy API и токены ботов — они нужны только для Bothost и хранятся там в переменных окружения.
- Боты размещаются отдельно: архив `bothost-bot.zip` из корня проекта загружается в Bothost.
- Клиенту достаточно ссылки на сайт и ссылок на ботов.
