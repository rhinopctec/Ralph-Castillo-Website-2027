# Ralph Castillo website

- `Ralph Castillo Profile.html`: the whole website in one file. Double-click to look around. Forms don't send.
- `Ralph Castillo Admin.html`: the admin side with made-up tickets and messages. No password needed.
- `site/`: the real website. This is what goes on the server.
- `tools/build-previews.sh`: rebuilds the two files above after a change.

## Put it online with Docker

Run this on the server. Run it again to update; settings, tickets and messages are kept.

```bash
curl -fsSL https://raw.githubusercontent.com/rhinopctec/Ralph-Castillo-Website-2027/main/install.sh | bash
```

It uses port 8097 (put `PORT=8100` before `bash` to change it) and installs in `~/docker/ralphcastillo-web`.
Then point the ralphcastillo.com tunnel route at it, and create the admin account with the setup key it shows.
To go back, point the route at the old address again.

## Or put it on normal web hosting

Needs PHP 8.1 or newer on Apache (normal cPanel hosting), with pdo_sqlite or pdo_mysql, mbstring, openssl and curl.

1. Upload everything inside `site/` to the web folder (`public_html`).
2. Copy `app/config.sample.php` to `app/config.php`. Fill in the values marked CHANGE ME.
   - Mail: fill in the SMTP server and change `transport` from `log` to `smtp`. Until then no email goes out.
   - Security: put a long random text in `setup_key`.
3. Open `/admin/setup.php`, enter that key and choose your user name and password (12 characters or more).
4. Set `setup_key` back to `''`.
5. Open `/admin/health.php`. It checks the server and can send you a test email.
6. Send yourself a ticket and a contact message.
7. Check that `/app/config.php` in the browser is refused. If it opens, stop: the server is ignoring `.htaccess`.

`app/config.php` holds passwords. Never put it in a repository or send it to anyone. Back up `app/data` if you use SQLite.

## Turn on AI chat

The chat works without AI, using the prepared answers in `app/chat-topics.php`. To use AI, create a key at
platform.claude.com, set a monthly spend limit there, and put the key in `config.php` under `chat`, `api_key`.
It uses Claude Haiku 5.5. If the AI can't answer, or the daily limit is reached, the prepared answers take over.

The AI takes its facts from the home page and the help desk texts, so changing `index.html` changes what it knows.
The prepared answers don't follow along: update `app/chat-topics.php` too.

## Where things are

- Home page: `index.html`, `style.css`, `script.js`
- Words on the other pages: `app/lang/en.php` and `app/lang/es.php`
- Look of the other pages: `css/site.css`, `css/chat.css`; admin: `css/admin.css`, `css/dashboard.css`
- Ticket categories: `app/lib/tickets.php`, with the customer wording under `opt` in both language files
