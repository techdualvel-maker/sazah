<?php
// The website's private settings.
//
// Save a copy of this file named sazah-config.php ONE FOLDER ABOVE the website folder.
// On Hostinger that is the folder that contains public_html (File Manager: go up one level from
// public_html). Browsers cannot open it there, and deploying a new version never overwrites it.
// Never share this file or put it on GitHub.
return [
    // From hPanel, Websites, Manage, Databases, MySQL Databases.
    'db_host' => 'localhost',
    'db_port' => 3306,
    'db_name' => '',
    'db_user' => '',
    'db_pass' => '',

    // Any long phrase only you know (16 characters or more). You type it once, at /admin,
    // to create the first administrator. Nobody can do that without it.
    'setup_key' => '',

    // The site's full address, with no slash at the end.
    'site_url' => 'https://sazah.in',

    // Optional: get an email for each new message. Leave blank to read them in the admin only.
    'notify_email' => '',
    'mail_from' => '',   // an address on your own domain, such as website@sazah.in

    // Optional: where uploaded photos are kept. Blank means a folder named sazah-uploads beside
    // this file, which a new deployment never touches.
    'uploads_dir' => '',

    // Optional: the AI key for the listing writer (Google Gemini or Claude). It is easier to paste it in the admin, under
    // Inventory & Listings, AI writer. A key here is used instead of that one.
    'ai_key' => '',
];
