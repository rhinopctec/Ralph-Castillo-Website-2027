<?php
/*
 * Website settings.
 *
 * 1. Copy this file to  app/config.php
 * 2. Fill in the values marked CHANGE ME
 * 3. Never put config.php in a repository or send it to anyone: it holds passwords.
 */
return [

    // ---------------------------------------------------------------- Site
    'site' => [
        'name'               => 'Ralph Castillo',
        'url'                => 'https://ralphcastillo.com',   // no trailing slash
        'base_path'          => '',                             // leave '' when the site is at the domain root
        'phone_primary'      => '(813) 564-3393',
        'email_public'       => 'Ralph.W.Castillo@gmail.com',
        'email_support'      => 'Ralph.W.Castillo@gmail.com',   // shown on reports made with the admin tools
        'linkedin'           => 'https://linkedin.com/in/r-w-castillo-716420135',
        'github_clientdocs'  => 'https://github.com/rhinopctec/Client-IT-Infrastructure-Documentation-Platform-by-Ralph-Castillo',
        'github_rhino'       => 'https://github.com/rhinopctec/Rhino',
        'timezone'           => 'America/Chicago',              // Houston

        // Link people open to start a remote session on your own remote support server. Leave '' to hide it.
        'remote_support_url' => '',
    ],

    // ---------------------------------------------------------------- Database
    // 'sqlite' keeps everything in one file in app/data and needs no setup (PHP extension pdo_sqlite).
    // For MySQL 8 set 'driver' => 'mysql' and fill in the rest.
    'db' => [
        'driver'   => 'sqlite',
        'host'     => '127.0.0.1',
        'port'     => 3306,
        'name'     => 'ralphcastillo',
        'user'     => 'CHANGE ME',
        'password' => 'CHANGE ME',
    ],

    // ---------------------------------------------------------------- Email
    'mail' => [
        // 'smtp' sends real email. 'log' only writes emails to app/data/mail.log.
        // Starts as 'log' so nothing is sent until you fill in your mail server below, then set 'smtp'.
        'transport'  => 'log',
        'host'       => 'CHANGE ME',                    // SMTP server
        'port'       => 587,
        'username'   => 'CHANGE ME',
        'password'   => 'CHANGE ME',
        'from_email' => 'helpdesk@ralphcastillo.com',   // CHANGE ME if you use another address
        'from_name'  => 'Ralph Castillo Help Desk',
        'staff_to'   => 'Ralph.W.Castillo@gmail.com',   // where new tickets and messages are announced
    ],

    // ---------------------------------------------------------------- Spam protection
    // Cloudflare Turnstile keys (Cloudflare dashboard > Turnstile). Leave both '' to turn it off.
    'turnstile' => [
        'site_key'   => '',
        'secret_key' => '',
    ],

    // ---------------------------------------------------------------- Chat assistant
    // Without a key it uses the prepared answers in app/chat-topics.php (free, nothing leaves the visitor's browser).
    // With a key from platform.claude.com it answers with AI. Set a monthly spend limit there too.
    'chat' => [
        'enabled'          => true,                 // false hides the chat
        'api_key'          => '',                   // keep it secret: only in config.php on the server
        'model'            => 'claude-haiku-5-5',   // small, fast and low cost
        'per_visitor_hour' => 30,                   // questions per visitor per hour
        'per_day'          => 500,                  // questions per day for the whole site; after that, prepared answers
    ],

    // ---------------------------------------------------------------- Security
    'security' => [
        // true ONLY when visitors can reach the server through Cloudflare alone (tunnel or firewall).
        // Otherwise leave false, or visitors could fake their address and get around the limits.
        'behind_cloudflare' => false,

        // One-time key for creating your account at /admin/setup.php.
        // Put any long random text here, use it once, then set it back to ''.
        'setup_key' => '',

        // Signed out after this many minutes without activity.
        'admin_idle_minutes' => 30,
    ],
];
