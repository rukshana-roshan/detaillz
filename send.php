<?php
/**
 * Detaillz Estimate & Project Request Handler
 * Handles both the 2-step quick form (contact.html) and the 6-step configurator (build.html).
 *
 * Security & Reliability Features:
 * - POST-only, Origin check, Honeypot trap
 * - File-based IP rate limiting (max 6 requests per 15 min)
 * - Duplicate submission guard (2 min window)
 * - Strict validation & sanitization
 * - Unique reference ID (DTZ-YYYYMMDD-XXXX)
 * - Persistent storage in protected storage/enquiries.jsonl (when writable)
 * - Agency notification + customer confirmation email via mail() (or configured mail settings)
 * - NEVER fakes success: returns ok=true only if accepted via storage AND/OR mail delivery.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// Load optional external config (outside VCS)
$config = [
    'to_email'       => getenv('DETAILLZ_TO_EMAIL') ?: 'hello@detaillz.com',
    'from_email'     => getenv('DETAILLZ_FROM_EMAIL') ?: 'hello@detaillz.com',
    'allowed_origin' => getenv('DETAILLZ_ALLOWED_ORIGIN') ?: 'www.detaillz.com',
    'enable_storage' => (getenv('DETAILLZ_ENABLE_STORAGE') !== 'false'),
    'enable_email'   => (getenv('DETAILLZ_ENABLE_EMAIL') !== 'false'),
    'storage_dir'    => __DIR__ . '/storage',
];
if (is_file(__DIR__ . '/config/config.php')) {
    $loaded = require __DIR__ . '/config/config.php';
    if (is_array($loaded)) {
        $config = array_merge($config, $loaded);
    }
}

function finish(int $code, array $payload): void {
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function cleanLine(string $key, int $max = 200): string {
    $v = $_POST[$key] ?? '';
    if (!is_string($v)) return '';
    return trim(mb_substr(preg_replace('/[\r\n\t]+/', ' ', $v), 0, $max));
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    finish(405, ['ok' => false, 'message' => 'Method not allowed.']);
}

// Honeypot spam trap
if (cleanLine('website', 100) !== '') {
    // Quietly ignore bot submission without storing or sending mail
    finish(200, ['ok' => true, 'ref' => 'DTZ-RECEIVED', 'message' => 'Thank you.']);
}

// Soft Origin check when Origin header is provided
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $host = parse_url($origin, PHP_URL_HOST) ?: '';
    $allowed = [$config['allowed_origin'], 'detaillz.com', 'localhost', '127.0.0.1'];
    if ($host !== '' && !in_array($host, $allowed, true)) {
        finish(403, ['ok' => false, 'message' => 'Request origin is not permitted.']);
    }
}

// Validate required fields
$name  = cleanLine('name', 120);
$email = filter_var(cleanLine('email', 160), FILTER_VALIDATE_EMAIL);
if ($name === '' || !$email) {
    finish(422, ['ok' => false, 'message' => 'Please provide your full name and a valid email address.']);
}

$phone    = cleanLine('phone', 40);
$business = cleanLine('business', 160);
$source   = cleanLine('source', 40) ?: 'contact_quick';
$pref     = cleanLine('preferred_contact', 40) ?: 'Email';
$needsRaw = (array) ($_POST['need'] ?? []);
$needs    = [];
foreach (array_slice($needsRaw, 0, 15) as $item) {
    if (is_string($item)) {
        $clean = trim(mb_substr(preg_replace('/[\r\n\t]+/', ' ', $item), 0, 100));
        if ($clean !== '') $needs[] = $clean;
    }
}
$message = is_string($_POST['message'] ?? null) ? trim(mb_substr($_POST['message'], 0, 8000)) : '';

// Rate limiting & duplicate guard (file-backed in protected storage dir)
$storageDir = $config['storage_dir'];
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$ipHash = hash('sha256', $ip . '|detaillz');
$dedupeHash = hash('sha256', strtolower($email) . '|' . implode(',', $needs) . '|' . substr($message, 0, 200));

if (is_dir($storageDir) && is_writable($storageDir)) {
    $rlFile = $storageDir . '/ratelimit.json';
    $now = time();
    $rl = is_file($rlFile) ? (json_decode((string) file_get_contents($rlFile), true) ?: []) : [];
    $rl = array_filter($rl, fn($entry) => is_array($entry) && ($now - ($entry['ts'] ?? 0)) < 900);

    $recentIp = array_filter($rl, fn($entry) => ($entry['ip'] ?? '') === $ipHash);
    if (count($recentIp) >= 6) {
        finish(429, ['ok' => false, 'message' => 'Too many requests in a short time. Please wait a few minutes or email hello@detaillz.com directly.']);
    }
    foreach ($rl as $entry) {
        if (($entry['hash'] ?? '') === $dedupeHash && ($now - ($entry['ts'] ?? 0)) < 120) {
            finish(409, ['ok' => false, 'message' => 'We just received this exact request. Please check your inbox or wait two minutes before resending.']);
        }
    }
    $rl[] = ['ip' => $ipHash, 'hash' => $dedupeHash, 'ts' => $now];
    @file_put_contents($rlFile, json_encode(array_values($rl)), LOCK_EX);
}

// Generate unique human-readable reference ID
try {
    $rand = strtoupper(bin2hex(random_bytes(2)));
} catch (Throwable $e) {
    $rand = strtoupper(substr(md5(uniqid('', true)), 0, 4));
}
$ref = 'DTZ-' . gmdate('Ymd') . '-' . $rand;

$record = [
    'ref'               => $ref,
    'created_at'        => gmdate('c'),
    'source'            => $source,
    'name'              => $name,
    'business'          => $business,
    'email'             => $email,
    'phone'             => $phone,
    'preferred_contact' => $pref,
    'needs'             => $needs,
    'message'           => $message,
    'status'            => 'new_enquiry',
];

// 1. Persist enquiry to protected JSONL log
$stored = false;
if ($config['enable_storage'] && is_dir($storageDir) && is_writable($storageDir)) {
    $line = json_encode($record, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "\n";
    $stored = (@file_put_contents($storageDir . '/enquiries.jsonl', $line, FILE_APPEND | LOCK_EX) !== false);
}

// 2. Send agency notification & customer confirmation
$emailed = false;
if ($config['enable_email']) {
    $subject = '=?UTF-8?B?' . base64_encode("[$ref] New estimate request from $name") . '?=';
    $body = "New Detaillz estimate request\n"
          . "Reference: $ref\n"
          . "Source: $source\n"
          . "Date (UTC): {$record['created_at']}\n\n"
          . "Needs: " . ($needs ? implode(', ', $needs) : 'Not specified') . "\n"
          . "Name: $name\n"
          . "Business: " . ($business ?: '—') . "\n"
          . "Email: $email\n"
          . "Phone: " . ($phone ?: '—') . "\n"
          . "Preferred contact: $pref\n\n"
          . "Details:\n" . ($message ?: '(No extra notes)') . "\n";

    $headers = implode("\r\n", [
        'From: Detaillz Website <' . $config['from_email'] . '>',
        'Reply-To: ' . $email,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
    ]);
    $emailed = @mail($config['to_email'], $subject, $body, $headers);

    if ($emailed) {
        $confirmSubj = '=?UTF-8?B?' . base64_encode("We received your Detaillz request ($ref)") . '?=';
        $confirmBody = "Hi $name,\n\n"
            . "Thank you for contacting Detaillz. We received your request and assigned reference $ref.\n\n"
            . "What happens next:\n"
            . "1. A real person reviews your project details.\n"
            . "2. We reply within one business day with a clear plan and written price.\n"
            . "3. There is no cost or obligation until you approve.\n\n"
            . "Summary of what you asked about:\n"
            . ($needs ? '- ' . implode("\n- ", $needs) . "\n\n" : "\n")
            . "If you need to add anything, just reply to this email or write to hello@detaillz.com.\n\n"
            . "Every detail, handled.\n"
            . "Detaillz — https://www.detaillz.com\n";
        $confirmHeaders = implode("\r\n", [
            'From: Detaillz <' . $config['from_email'] . '>',
            'Reply-To: ' . $config['to_email'],
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
        ]);
        @mail($email, $confirmSubj, $confirmBody, $confirmHeaders);
    }
}

// Truthful response: never pretend success if neither storage nor email accepted the enquiry
if (!$stored && !$emailed) {
    finish(500, [
        'ok'      => false,
        'stored'  => false,
        'emailed' => false,
        'message' => 'Email delivery and server storage are not configured yet on this host. Please copy your summary and email hello@detaillz.com directly.'
    ]);
}

finish(200, [
    'ok'      => true,
    'ref'     => $ref,
    'stored'  => $stored,
    'emailed' => $emailed,
    'message' => 'Your request has been received. We reply within one business day.'
]);
