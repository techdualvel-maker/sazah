<?php
// Copy this file to config.php and fill it in. Never share or commit config.php.
return [
    // From your hosting panel, under "MySQL Databases".
    'db_host' => 'localhost',
    'db_port' => 3306,
    'db_name' => '',
    'db_user' => '',
    'db_pass' => '',

    // Any long phrase only you know (16 characters or more). You type it once, at /admin,
    // to create the first administrator. Nobody can do that without it.
    'setup_key' => '',

    // The site's full address, such as https://www.example.com (no slash at the end).
    'site_url' => '',

    // Optional: get an email for each new message. Leave blank to read them in the admin only.
    'notify_email' => '',
    'mail_from' => '',   // an address on your own domain, such as website@example.com
];
