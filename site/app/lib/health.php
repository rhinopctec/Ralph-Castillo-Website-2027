<?php
/**
 * Server self-check: finds the usual reasons forms or tickets fail on a host.
 * Each result: ['name' => ..., 'status' => 'ok'|'warn'|'fail', 'detail' => ...]
 */
function health_checks(bool $testSmtp = true): array
{
    $r = [];
    $add = function (string $name, string $status, string $detail) use (&$r) {
        $r[] = ['name' => $name, 'status' => $status, 'detail' => $detail];
    };

    // PHP & extensions
    $add('PHP version', PHP_VERSION_ID >= 80100 ? 'ok' : (PHP_VERSION_ID >= 70400 ? 'warn' : 'fail'),
        PHP_VERSION . (PHP_VERSION_ID >= 80100 ? '' : ' (8.1+ recommended)'));
    $dbExt = db_driver() === 'mysql' ? 'pdo_mysql' : 'pdo_sqlite';
    foreach ([$dbExt => 'the database (tickets cannot be saved without it)', 'mbstring' => 'text handling (fallback in use)',
              'openssl' => 'encrypted email (TLS) to Gmail', 'curl' => 'Turnstile check (falls back to streams)'] as $ext => $why) {
        $loaded = extension_loaded($ext);
        $critical = in_array($ext, [$dbExt, 'openssl'], true);
        $add("PHP extension: $ext", $loaded ? 'ok' : ($critical ? 'fail' : 'warn'), $loaded ? 'loaded' : "missing - needed for $why. Enable it in cPanel > Select PHP Version > Extensions.");
    }
    $max = (int)ini_get('max_execution_time');
    $add('Max execution time', ($max === 0 || $max >= 30) ? 'ok' : 'warn', $max === 0 ? 'unlimited' : "$max seconds");

    // Folders
    $writable = is_dir(DATA_DIR) && is_writable(DATA_DIR);
    if ($writable) {
        $add('app/data folder writable', 'ok', DATA_DIR);
    } else {
        $who = health_user_info();
        $add('app/data folder writable', 'fail', 'NOT writable by PHP. ' . $who['explain']
            . "\nFix (on the server, as root or with sudo):\n  chown -R {$who['run_as']} " . DATA_DIR . "\n  chmod -R 775 " . DATA_DIR
            . "\nPHP in a Docker container? Run it inside the container:\n  docker exec -u root <web-container> chown -R {$who['run_as']} " . DATA_DIR);
    }

    // Is the private app folder inside the public web root? Then it must be protected by .htaccess.
    $docRoot = realpath((string)($_SERVER['DOCUMENT_ROOT'] ?? '')) ?: '';
    $appReal = realpath(APP_DIR) ?: APP_DIR;
    if ($docRoot !== '' && strpos($appReal, rtrim($docRoot, '/') . '/') === 0) {
        $add('app folder location', 'warn', "The private app folder is inside the public web root ($appReal). It is only safe if Apache reads .htaccess "
            . '(AllowOverride All). Test: open /app/config.sample.php in a browser - it must show 403 Forbidden. '
            . 'Safer: move the app folder one level up, next to the web root (' . dirname($docRoot) . '/app).');
    }
    $sessDir = DATA_DIR . '/sessions';
    $add('Session storage', is_dir($sessDir) && is_writable($sessDir) ? 'ok' : 'warn',
        is_dir($sessDir) && is_writable($sessDir) ? $sessDir : 'Using the server default: ' . session_save_path());

    // Database read/write
    try {
        $pdo = db();
        $probe = 'health-' . bin2hex(random_bytes(6));
        $pdo->prepare('INSERT INTO rate_hits (bucket, at) VALUES (?, ?)')->execute([hash('sha256', $probe), time()]);
        $pdo->prepare('DELETE FROM rate_hits WHERE bucket = ?')->execute([hash('sha256', $probe)]);
        $tickets = (int)$pdo->query('SELECT COUNT(*) FROM tickets')->fetchColumn();
        if (db_driver() === 'mysql') {
            $ver = (string)$pdo->query('SELECT VERSION()')->fetchColumn();
            $where = 'MySQL ' . $ver . ' at ' . cfg('db.host') . ':' . cfg('db.port', 3306) . ', database "' . cfg('db.name') . '"';
        } else {
            $where = 'SQLite file in app/data';
        }
        $add('Database read/write', 'ok', "Working - $where ($tickets tickets stored)");
    } catch (Throwable $e) {
        $hint = '';
        if (db_driver() === 'mysql') {
            $m = $e->getMessage();
            if (strpos($m, '[1045]') !== false) {
                $hint = ' -> The username or password is wrong. Use MYSQL_USER and MYSQL_PASSWORD from your docker-compose/.env.';
            } elseif (strpos($m, '[1049]') !== false) {
                $hint = ' -> That database name does not exist. Use MYSQL_DATABASE, or create the database.';
            } elseif (strpos($m, '[2002]') !== false && strtolower((string)cfg('db.host')) === 'localhost') {
                $hint = " -> With 'localhost' PHP looks for a local socket file. Use '127.0.0.1' instead.";
            } elseif (strpos($m, '[2002]') !== false || strpos($m, '[2006]') !== false) {
                $hint = ' -> Cannot reach MySQL at ' . cfg('db.host') . ':' . cfg('db.port', 3306)
                      . '. Is the container running, and is port 3306 published (ports: "127.0.0.1:3306:3306")? If PHP runs in a container, use the MySQL service name as host.';
            } elseif (strpos($m, '[1044]') !== false || strpos($m, '[1142]') !== false) {
                $hint = ' -> The user has no rights on this database: GRANT ALL ON ' . cfg('db.name') . ".* TO '" . cfg('db.user') . "'@'%';";
            } elseif (strpos($m, '[1146]') !== false) {
                $hint = ' -> A table is missing. Reload this page: the site creates missing tables automatically. If it repeats, the MySQL user may lack CREATE rights.';
            } elseif (strpos($m, '[3750]') !== false || strpos($m, '[1142]') !== false) {
                $hint = ' -> MySQL refused to create a table. Check the user has CREATE rights on ' . cfg('db.name') . '.';
            } elseif (stripos($m, 'already exists') !== false || strpos($m, '[1050]') !== false) {
                $hint = ' -> Another app already has a table with the same name in this database. Give the site its own database (see README.md).';
            } else {
                $hint = ' -> Check the db settings in app/config.php.';
            }
        }
        $add('Database read/write', 'fail', 'Error: ' . $e->getMessage() . $hint);
    }

    if (db_driver() === 'mysql' && in_array((string)cfg('db.password', ''), ['', 'CHANGE ME'], true)) {
        $add('Database password set', 'fail', "db.password in app/config.php is empty or still 'CHANGE ME' (use MYSQL_PASSWORD).");
    }

    // Config
    $url = (string)cfg('site.url', '');
    $host = preg_replace('/:\d+$/', '', (string)($_SERVER['HTTP_HOST'] ?? ''));
    $urlHost = (string)parse_url($url, PHP_URL_HOST);
    $add('Site URL setting', ($url !== '' && ($host === '' || strcasecmp($urlHost, $host) === 0)) ? 'ok' : 'warn',
        $url . ($host && strcasecmp($urlHost, $host) !== 0 ? " - but this page was opened on $host. Ticket links in emails use the setting." : ''));
    $transport = (string)cfg('mail.transport');
    $pw = (string)cfg('mail.password', '');
    if ($transport === 'log') {
        $add('Email mode', 'warn', "'log' - emails are only written to app/data/mail.log, nothing is sent. Set mail.transport to 'smtp' to go live.");
    } else {
        $add('Email password set', ($pw !== '' && stripos($pw, 'CHANGE ME') !== 0) ? 'ok' : 'fail',
            ($pw !== '' && stripos($pw, 'CHANGE ME') !== 0) ? 'yes' : 'mail.password in app/config.php is still the placeholder.');
    }
    $sk = (string)cfg('turnstile.site_key', ''); $ss = (string)cfg('turnstile.secret_key', '');
    $add('Turnstile spam check', ($sk === '' && $ss === '') ? 'warn' : (($sk !== '' && $ss !== '') ? 'ok' : 'fail'),
        ($sk === '' && $ss === '') ? 'off (optional)' : (($sk !== '' && $ss !== '') ? 'on' : 'Only one of the two keys is filled in: forms will reject every submit. Fill in both or clear both.'));
    $add('Chat assistant', 'ok', !chat_enabled() ? 'hidden' : (chat_ai_enabled() ? 'AI answers (' . cfg('chat.model', 'claude-haiku-5-5') . '), with prepared answers as backup' : 'prepared answers; add chat.api_key in app/config.php for AI answers'));
    $add('HTTPS detected', is_https() ? 'ok' : 'warn', is_https() ? 'yes' : 'no - session cookies are not marked secure');
    $add('Setup key', cfg('security.setup_key', '') === '' ? 'ok' : 'warn',
        cfg('security.setup_key', '') === '' ? 'cleared' : 'still set - clear it in app/config.php once your staff account exists');

    // SMTP reachability
    if ($testSmtp && $transport !== 'log') {
        $hostName = (string)cfg('mail.host'); $port = (int)cfg('mail.port', 587);
        $t = microtime(true);
        $fp = @fsockopen($hostName, $port, $errno, $errstr, 6);
        $ms = (int)((microtime(true) - $t) * 1000);
        if ($fp) {
            $banner = trim((string)fgets($fp, 512));
            fclose($fp);
            $add("Mail server $hostName:$port", 'ok', "reachable in {$ms} ms ($banner)");
        } else {
            $add("Mail server $hostName:$port", 'fail', "cannot connect ($errstr). Your host may block outgoing port $port: ask them to allow SMTP to $hostName, or try port 465.");
        }
    }

    // Recent errors
    $log = DATA_DIR . '/php-error.log';
    if (is_readable($log)) {
        $lines = array_slice(file($log, FILE_IGNORE_NEW_LINES) ?: [], -15);
        $add('Recent errors (app/data/php-error.log)', $lines ? 'warn' : 'ok', $lines ? implode("\n", $lines) : 'none');
    } else {
        $add('Recent errors', 'ok', 'no error log yet');
    }
    return $r;
}

/** Which OS user PHP runs as, and who owns app/data - so the fix command is exact. */
function health_user_info(): array
{
    $proc = $procUid = null;
    if (function_exists('posix_geteuid')) {
        $procUid = posix_geteuid();
        $info = function_exists('posix_getpwuid') ? posix_getpwuid($procUid) : null;
        $proc = $info['name'] ?? (string)$procUid;
    }
    $ownerUid = is_dir(DATA_DIR) ? @fileowner(DATA_DIR) : false;
    $owner = null;
    if ($ownerUid !== false) {
        $oi = function_exists('posix_getpwuid') ? posix_getpwuid($ownerUid) : null;
        $owner = ($oi['name'] ?? 'uid ' . $ownerUid) . " (uid $ownerUid)";
    }
    $runAs = $proc ? "$proc:$proc" : 'www-data:www-data';
    $explain = ($proc ? "PHP runs as user '$proc' (uid $procUid)" : 'PHP usually runs as www-data (Debian/Ubuntu) or apache (RHEL)')
        . ($owner ? ", but the folder is owned by $owner." : '. The folder does not exist yet: create app/data.');
    return ['run_as' => $runAs, 'explain' => $explain];
}
