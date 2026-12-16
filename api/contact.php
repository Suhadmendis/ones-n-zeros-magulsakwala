<?php
// Backend single source for Magul Sakwala's public contact details.
// MUST match src/constants/contact.js (the frontend source). Change both together.
// Not an endpoint — denied over HTTP in api/.htaccess; use: $contact = require __DIR__ . '/contact.php';

$countryCode = '94';
$number = '772774022'; // without the leading 0

return [
    // "+94 77 277 4022"
    'phone_display' => '+' . $countryCode . ' ' . substr($number, 0, 2) . ' ' . substr($number, 2, 3) . ' ' . substr($number, 5),
    // "+94772774022"
    'phone_e164' => '+' . $countryCode . $number,
    // "https://wa.me/94772774022"
    'whatsapp_url' => 'https://wa.me/' . $countryCode . $number,
];
