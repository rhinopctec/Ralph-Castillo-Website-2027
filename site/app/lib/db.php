<?php
/**
 * Database: MySQL 8 (recommended) or SQLite, chosen in app/config.php -> 'db' => ['driver' => ...].
 * All dates are stored in UTC.
 */

function db_driver(): string
{
    return cfg('db.driver', 'sqlite') === 'mysql' ? 'mysql' : 'sqlite';
}

/** SQL expression for "now" in UTC, for the current driver. */
function sql_now(): string
{
    return db_driver() === 'mysql' ? 'UTC_TIMESTAMP()' : "datetime('now')";
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo) {
        return $pdo;
    }
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    if (db_driver() === 'mysql') {
        if (!extension_loaded('pdo_mysql')) {
            throw new RuntimeException('The PHP extension pdo_mysql is not installed.');
        }
        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
            cfg('db.host', '127.0.0.1'), (int)cfg('db.port', 3306), cfg('db.name', ''));
        $options[PDO::ATTR_TIMEOUT] = 5;
        $pdo = new PDO($dsn, (string)cfg('db.user', ''), (string)cfg('db.password', ''), $options);
        $pdo->exec("SET time_zone = '+00:00'");
        $pdo->exec("SET SESSION sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION'");
    } else {
        if (!extension_loaded('pdo_sqlite')) {
            throw new RuntimeException('The PHP extension pdo_sqlite is not installed. Use MySQL instead (db.driver = mysql).');
        }
        if (!is_dir(DATA_DIR)) {
            mkdir(DATA_DIR, 0750, true);
        }
        $pdo = new PDO('sqlite:' . DATA_DIR . '/site.sqlite', null, null, $options);
        try {
            $pdo->exec('PRAGMA journal_mode = WAL');
        } catch (PDOException $e) {
            // Some file systems don't support WAL; the default mode works everywhere.
        }
        $pdo->exec('PRAGMA foreign_keys = ON');
        $pdo->exec('PRAGMA busy_timeout = 5000');
    }
    migrate($pdo);
    return $pdo;
}

/**
 * Create any missing tables. Checks the database itself on every request (one fast query),
 * so it repairs itself if tables were dropped, the database was changed, or a setup was interrupted.
 */
const APP_TABLES = ['tickets', 'ticket_messages', 'contact_messages', 'admins', 'rate_hits', 'audit_log'];

function migrate(PDO $pdo): void
{
    $placeholders = implode(',', array_fill(0, count(APP_TABLES), '?'));
    if (db_driver() === 'mysql') {
        $q = $pdo->prepare("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name IN ($placeholders)");
    } else {
        $q = $pdo->prepare("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name IN ($placeholders)");
    }
    $q->execute(APP_TABLES);
    if ((int)$q->fetchColumn() === count(APP_TABLES)) {
        return;
    }
    foreach (db_driver() === 'mysql' ? schema_mysql() : schema_sqlite() as $sql) {
        $pdo->exec($sql);
    }
}

function schema_mysql(): array
{
    $opts = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    return [
        "CREATE TABLE IF NOT EXISTS tickets (
            id           INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            number       VARCHAR(12)  NOT NULL,
            access_key   VARCHAR(64)  NOT NULL,
            name         VARCHAR(80)  NOT NULL,
            email        VARCHAR(254) NOT NULL,
            phone        VARCHAR(25)  NOT NULL DEFAULT '',
            company      VARCHAR(120) NOT NULL DEFAULT '',
            subject      VARCHAR(120) NOT NULL,
            category     VARCHAR(20)  NOT NULL,
            priority     VARCHAR(10)  NOT NULL DEFAULT 'normal',
            status       VARCHAR(10)  NOT NULL DEFAULT 'new',
            device       VARCHAR(20)  NOT NULL DEFAULT '',
            contact_pref VARCHAR(20)  NOT NULL DEFAULT 'email',
            lang         CHAR(2)      NOT NULL DEFAULT 'en',
            created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY uq_tickets_number (number),
            KEY idx_tickets_status (status, updated_at),
            KEY idx_tickets_email (email)
        ) $opts",
        "CREATE TABLE IF NOT EXISTS ticket_messages (
            id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            ticket_id   INT UNSIGNED NOT NULL,
            author_type VARCHAR(10)  NOT NULL,
            author_name VARCHAR(80)  NOT NULL,
            body        TEXT         NOT NULL,
            created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
            KEY idx_msg_ticket (ticket_id, id),
            CONSTRAINT fk_msg_ticket FOREIGN KEY (ticket_id) REFERENCES tickets (id) ON DELETE CASCADE
        ) $opts",
        "CREATE TABLE IF NOT EXISTS contact_messages (
            id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            name       VARCHAR(80)  NOT NULL,
            email      VARCHAR(254) NOT NULL,
            phone      VARCHAR(25)  NOT NULL DEFAULT '',
            company    VARCHAR(120) NOT NULL DEFAULT '',
            topic      VARCHAR(20)  NOT NULL,
            message    TEXT         NOT NULL,
            lang       CHAR(2)      NOT NULL DEFAULT 'en',
            handled    TINYINT(1)   NOT NULL DEFAULT 0,
            created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
            KEY idx_contact_handled (handled, id)
        ) $opts",
        "CREATE TABLE IF NOT EXISTS admins (
            id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            username      VARCHAR(40)  NOT NULL,
            display_name  VARCHAR(80)  NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
            last_login_at DATETIME     NULL,
            UNIQUE KEY uq_admins_username (username)
        ) $opts",
        "CREATE TABLE IF NOT EXISTS rate_hits (
            id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            bucket CHAR(64) NOT NULL,
            at     INT UNSIGNED NOT NULL,
            KEY idx_rate (bucket, at)
        ) $opts",
        "CREATE TABLE IF NOT EXISTS audit_log (
            id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            actor      VARCHAR(80)  NOT NULL,
            action     VARCHAR(40)  NOT NULL,
            detail     VARCHAR(500) NOT NULL DEFAULT '',
            ip         VARCHAR(45)  NOT NULL DEFAULT '',
            created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
            KEY idx_audit_actor (actor, id)
        ) $opts",
    ];
}

function schema_sqlite(): array
{
    return [
        "CREATE TABLE IF NOT EXISTS tickets (
            id INTEGER PRIMARY KEY AUTOINCREMENT, number TEXT NOT NULL UNIQUE, access_key TEXT NOT NULL,
            name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', company TEXT NOT NULL DEFAULT '',
            subject TEXT NOT NULL, category TEXT NOT NULL, priority TEXT NOT NULL DEFAULT 'normal', status TEXT NOT NULL DEFAULT 'new',
            device TEXT NOT NULL DEFAULT '', contact_pref TEXT NOT NULL DEFAULT 'email', lang TEXT NOT NULL DEFAULT 'en',
            created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))",
        "CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status, updated_at)",
        "CREATE INDEX IF NOT EXISTS idx_tickets_email ON tickets(email)",
        "CREATE TABLE IF NOT EXISTS ticket_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT, ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
            author_type TEXT NOT NULL, author_name TEXT NOT NULL, body TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now')))",
        "CREATE INDEX IF NOT EXISTS idx_msg_ticket ON ticket_messages(ticket_id, id)",
        "CREATE TABLE IF NOT EXISTS contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '',
            company TEXT NOT NULL DEFAULT '', topic TEXT NOT NULL, message TEXT NOT NULL, lang TEXT NOT NULL DEFAULT 'en', handled INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL DEFAULT (datetime('now')))",
        "CREATE TABLE IF NOT EXISTS admins (
            id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL UNIQUE COLLATE NOCASE, display_name TEXT NOT NULL,
            password_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), last_login_at TEXT)",
        "CREATE TABLE IF NOT EXISTS rate_hits (id INTEGER PRIMARY KEY AUTOINCREMENT, bucket TEXT NOT NULL, at INTEGER NOT NULL)",
        "CREATE INDEX IF NOT EXISTS idx_rate ON rate_hits(bucket, at)",
        "CREATE TABLE IF NOT EXISTS audit_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT, actor TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '',
            ip TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')))",
    ];
}

/** Escape user text for a LIKE pattern; use with  LIKE ? ESCAPE '!'  (works on MySQL and SQLite). */
function like_pattern(string $text): string
{
    return '%' . str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $text) . '%';
}

function audit(string $actor, string $action, string $detail = ''): void
{
    db()->prepare('INSERT INTO audit_log (actor, action, detail, ip) VALUES (?, ?, ?, ?)')
        ->execute([mb_substr($actor, 0, 80), $action, mb_substr($detail, 0, 500), client_ip()]);
}
