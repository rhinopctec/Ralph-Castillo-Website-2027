<?php
require __DIR__ . '/../_init.php';
if (is_post()) {
    require_csrf();
    admin_logout();
    flash('success', 'You have been signed out.');
}
redirect('/admin/');
