<?php
/**
 * Copy this file to config/config.php on your server and adjust values.
 * Never commit config/config.php or real credentials to Git.
 */
return [
    'to_email'       => 'hello@detaillz.com',
    'from_email'     => 'hello@detaillz.com', // Must be a real mailbox on your domain for SPF/DKIM
    'allowed_origin' => 'www.detaillz.com',
    'enable_storage' => true,
    'enable_email'   => true,
];
