<?php
/**
 * Kontaktformular-Versand für www.kaminfachmann.com
 * Läuft auf jedem Hosting mit PHP und konfiguriertem mail() (bzw. SMTP-Relay des Hosters).
 * Empfänger und Absender hier anpassen.
 */
declare(strict_types=1);

const RECIPIENT = 'info@kaminfachmann.com';
const SENDER    = 'website@kaminfachmann.com'; // Adresse der eigenen Domain (SPF!)

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(int $code, array $data): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['ok' => false, 'error' => 'method_not_allowed']);
}

// Honeypot: Bots füllen dieses Feld aus – still "erfolgreich" antworten.
if (!empty($_POST['website'])) {
    respond(200, ['ok' => true]);
}

$clean = static fn(string $key, int $max = 200): string =>
    trim(mb_substr(str_replace(["\r", "\0"], '', (string)($_POST[$key] ?? '')), 0, $max));

$name    = $clean('name');
$email   = $clean('email');
$phone   = $clean('telefon', 60);
$topic   = $clean('thema', 60);
$message = trim(mb_substr((string)($_POST['nachricht'] ?? ''), 0, 5000));
$consent = ($_POST['datenschutz'] ?? '') === 'ja';

if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || !$consent) {
    respond(422, ['ok' => false, 'error' => 'validation']);
}

// Header-Injection ausschließen
$name = str_replace("\n", ' ', $name);

$subject = '=?UTF-8?B?' . base64_encode("Anfrage über kaminfachmann.com – {$topic}") . '?=';
$body = "Neue Anfrage über das Kontaktformular\n\n"
      . "Thema:   {$topic}\n"
      . "Name:    {$name}\n"
      . "E-Mail:  {$email}\n"
      . "Telefon: " . ($phone !== '' ? $phone : '-') . "\n\n"
      . "Nachricht:\n{$message}\n";

$headers = [
    'From: Kaminfachmann Website <' . SENDER . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
];

$sent = mail(RECIPIENT, $subject, $body, implode("\r\n", $headers));

// Ohne JavaScript (klassischer POST) zurück zur Kontaktseite leiten
$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');
if (!$wantsJson) {
    header('Location: /kontakt/?gesendet=' . ($sent ? '1' : '0'), true, 303);
    exit;
}

$sent ? respond(200, ['ok' => true]) : respond(500, ['ok' => false, 'error' => 'mail_failed']);
