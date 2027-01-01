<?php
/** HelpDesk tickets: options, create, look up, reply, notify. */

// Staff wording (English). Customers see the same keys translated: app/lang/xx.php -> 'opt'.
const TICKET_CATEGORIES = [
    'access'   => 'Sign-in and passwords',
    'email'    => 'Email and Outlook',
    'm365'     => 'Microsoft 365, Teams and files',
    'security' => 'Suspicious email or security',
    'computer' => 'Windows computer',
    'server'   => 'Server or virtual machine',
    'network'  => 'Network and VPN',
    'other'    => 'Something else',
];

const TICKET_PRIORITIES = ['low' => 'Low', 'normal' => 'Normal', 'high' => 'High: it slows them down', 'urgent' => 'Urgent: they can\'t work'];

const TICKET_DEVICES = ['' => 'Not given', 'windows' => 'Windows computer', 'mac' => 'Mac', 'mobile' => 'Phone or tablet', 'web' => 'Web or cloud app', 'server' => 'Server', 'other' => 'Other'];

const TICKET_CONTACT_PREFS = ['email' => 'Email', 'phone' => 'Phone call'];

const TICKET_STATUSES = [
    'new'      => 'New',
    'open'     => 'In progress',
    'waiting'  => 'Waiting on you',
    'resolved' => 'Resolved',
    'closed'   => 'Closed',
];

/** Staff-facing wording for statuses. */
const ADMIN_STATUSES = ['new' => 'New', 'open' => 'In progress', 'waiting' => 'Waiting on customer', 'resolved' => 'Resolved', 'closed' => 'Closed'];

function label(array $options, string $key): string
{
    return $options[$key] ?? $key;
}

/** Ticket numbers look like RC-7KQ4M2: easy to read out on the phone, no 0/O or 1/I. */
function new_ticket_number(): string
{
    $alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    do {
        $code = '';
        for ($i = 0; $i < 6; $i++) {
            $code .= $alphabet[random_int(0, strlen($alphabet) - 1)];
        }
        $number = 'RC-' . $code;
        $exists = db()->prepare('SELECT 1 FROM tickets WHERE number = ?');
        $exists->execute([$number]);
    } while ($exists->fetchColumn());
    return $number;
}

function normalize_ticket_number(string $input): string
{
    $clean = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $input) ?? '');
    if (strpos($clean, 'RC') === 0 && strlen($clean) > 6) {
        $clean = substr($clean, 2);
    }
    return 'RC-' . substr($clean, 0, 6);
}

/** Private link the customer uses to view and reply to their ticket. */
function ticket_link(array $ticket): string
{
    return absolute_url('/helpdesk/ticket.php') . '?t=' . rawurlencode($ticket['number']) . '&k=' . rawurlencode($ticket['access_key']);
}

function create_ticket(array $d): array
{
    $pdo = db();
    $pdo->beginTransaction();
    $number = new_ticket_number();
    $key = bin2hex(random_bytes(24));
    $pdo->prepare('INSERT INTO tickets (number, access_key, name, email, phone, company, subject, category, priority, device, contact_pref, lang)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        ->execute([$number, $key, $d['name'], $d['email'], $d['phone'], $d['company'], $d['subject'], $d['category'],
                   $d['priority'], $d['device'], $d['contact_pref'], valid_lang($d['lang'] ?? null)]);
    $id = (int)$pdo->lastInsertId();
    $pdo->prepare('INSERT INTO ticket_messages (ticket_id, author_type, author_name, body) VALUES (?, ?, ?, ?)')
        ->execute([$id, 'customer', $d['name'], $d['description']]);
    $pdo->commit();
    return get_ticket($id);
}

function get_ticket(int $id): ?array
{
    $q = db()->prepare('SELECT * FROM tickets WHERE id = ?');
    $q->execute([$id]);
    return $q->fetch() ?: null;
}

/** Customer access: ticket number + secret key from their link. Constant-time compare. */
function find_ticket_for_customer(string $number, string $key): ?array
{
    if ($key === '' || strlen($key) > 100) {
        return null;
    }
    $q = db()->prepare('SELECT * FROM tickets WHERE number = ?');
    $q->execute([normalize_ticket_number($number)]);
    $ticket = $q->fetch();
    if (!$ticket || !hash_equals($ticket['access_key'], $key)) {
        return null;
    }
    return $ticket;
}

function ticket_messages(int $ticketId, bool $includeNotes = false): array
{
    $sql = 'SELECT * FROM ticket_messages WHERE ticket_id = ?' . ($includeNotes ? '' : " AND author_type != 'note'") . ' ORDER BY id';
    $q = db()->prepare($sql);
    $q->execute([$ticketId]);
    return $q->fetchAll();
}

function add_ticket_message(int $ticketId, string $type, string $author, string $body, ?string $newStatus = null): void
{
    $pdo = db();
    $pdo->prepare('INSERT INTO ticket_messages (ticket_id, author_type, author_name, body) VALUES (?, ?, ?, ?)')
        ->execute([$ticketId, $type, $author, $body]);
    if ($newStatus !== null && isset(TICKET_STATUSES[$newStatus])) {
        $pdo->prepare('UPDATE tickets SET status = ?, updated_at = ' . sql_now() . ' WHERE id = ?')->execute([$newStatus, $ticketId]);
    } else {
        $pdo->prepare('UPDATE tickets SET updated_at = ' . sql_now() . ' WHERE id = ?')->execute([$ticketId]);
    }
}

function set_ticket_fields(int $ticketId, string $status, string $priority): void
{
    if (!isset(TICKET_STATUSES[$status]) || !isset(TICKET_PRIORITIES[$priority])) {
        return;
    }
    db()->prepare('UPDATE tickets SET status = ?, priority = ?, updated_at = ' . sql_now() . ' WHERE id = ?')
        ->execute([$status, $priority, $ticketId]);
}

// ---------------------------------------------------------------- notifications
// Customer emails use the language the customer wrote in; staff emails are in English.

/** Main ticket facts in the current language. */
function ticket_summary_rows(array $t): array
{
    return [
        t('ticket.label')    => $t['number'],
        t('mail.subject')    => $t['subject'],
        t('ticket.category') => t('opt.category.' . $t['category']),
        t('ticket.urgency')  => t('opt.priority.' . $t['priority']),
        t('mail.status')     => t('opt.status.' . $t['status']),
    ];
}

/** Email to the customer with the private link button. */
function mail_customer(array $t, string $subject, string $heading, string $intro, array $rows): void
{
    $link = ticket_link($t);
    $body = t('mail.hi', $t['name']) . "\n\n" . $intro;
    send_mail($t['email'], $subject, email_html($heading, $body, $rows, $link, t('mail.view')), email_text($heading, $body, $rows, $link));
}

function mail_staff(array $t, string $subject, string $heading, string $body, array $rows): void
{
    $admin = absolute_url('/admin/ticket.php') . '?id=' . $t['id'];
    send_mail((string)cfg('mail.staff_to'), $subject, email_html($heading, $body, $rows, $admin, 'Open in admin'), email_text($heading, $body, $rows, $admin), $t['email'], $t['name']);
}

function notify_ticket_created(array $t, string $description): void
{
    with_lang($t['lang'], function () use ($t) {
        mail_customer($t, t('mail.created_s', $t['number'], $t['subject']), t('mail.created_h'), t('mail.created_b'), ticket_summary_rows($t));
    });
    with_lang('en', function () use ($t, $description) {
        $rows = ticket_summary_rows($t) + [
            'Name'        => $t['name'],
            'Email'       => $t['email'],
            'Phone'       => $t['phone'] ?: '-',
            'Company'     => $t['company'] ?: '-',
            'Language'    => LANGS[valid_lang($t['lang'])],
            'Where'       => label(TICKET_DEVICES, $t['device']),
            'Contact by'  => label(TICKET_CONTACT_PREFS, $t['contact_pref']),
            'Details'     => $description,
        ];
        mail_staff($t, "New ticket {$t['number']} [" . strtoupper($t['priority']) . "]: {$t['subject']}", 'New support ticket', 'A new ticket was submitted on the website.', $rows);
    });
}

function notify_customer_reply(array $t, string $body): void
{
    with_lang('en', function () use ($t, $body) {
        mail_staff($t, "Customer replied on {$t['number']}: {$t['subject']}", "{$t['name']} replied", $body, ['Ticket' => $t['number']]);
    });
}

function notify_staff_reply(array $t, string $staffName, string $body): void
{
    with_lang($t['lang'], function () use ($t, $staffName, $body) {
        mail_customer($t, t('mail.reply_s', $t['number'], $t['subject']), t('mail.reply_h'), t('mail.reply_b', $staffName) . "\n\n" . $body,
            [t('mail.status') => t('opt.status.' . $t['status'])]);
    });
}

/** Send the private link again (requested on the status page). */
function notify_ticket_link(array $t): void
{
    with_lang($t['lang'], function () use ($t) {
        mail_customer($t, t('mail.link_s', $t['number']), t('mail.link_h'), t('mail.link_b'), [t('ticket.label') => $t['number'], t('mail.subject') => $t['subject']]);
    });
}
