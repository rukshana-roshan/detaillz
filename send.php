<?php
// Receives the free estimate form and emails it to the studio.
// Change these two addresses if needed. FROM must be a mailbox on your own domain.
const TO   = 'hello@detaillz.com';
const FROM = 'hello@detaillz.com';

header('Content-Type: application/json; charset=utf-8');

function finish(int $code, bool $ok): void {
    http_response_code($code);
    echo json_encode(['ok' => $ok]);
    exit;
}

function line(string $key, int $max = 200): string {
    $v = $_POST[$key] ?? '';
    return is_string($v) ? trim(mb_substr(preg_replace('/[\r\n\t]+/', ' ', $v), 0, $max)) : '';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') finish(405, false);
if (line('website') !== '') finish(200, true); // hidden field filled in: a spam robot

$name  = line('name');
$email = filter_var(line('email'), FILTER_VALIDATE_EMAIL);
if ($name === '' || !$email) finish(422, false);

$needs = array_filter((array) ($_POST['need'] ?? []), 'is_string');
$needs = array_map(fn($n) => mb_substr(preg_replace('/[\r\n]+/', ' ', $n), 0, 80), array_slice($needs, 0, 12));
$msg   = is_string($_POST['message'] ?? null) ? mb_substr(trim($_POST['message']), 0, 5000) : '';

$body = "New free estimate request\n\n"
      . 'Needs: ' . implode(', ', $needs) . "\n"
      . "Name: $name\nEmail: $email\n"
      . 'Phone: ' . line('phone', 40) . "\n"
      . 'Business: ' . line('business') . "\n\n$msg\n";

$headers = [
    'From'         => 'Detaillz website <' . FROM . '>',
    'Reply-To'     => $email,
    'Content-Type' => 'text/plain; charset=utf-8',
];
$ok = mail(TO, '=?UTF-8?B?' . base64_encode("Estimate request from $name") . '?=', $body, $headers);
finish($ok ? 200 : 500, $ok);
