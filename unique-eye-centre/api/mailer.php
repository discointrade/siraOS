<?php
/**
 * Unique Eye Centre Limited — Email Verification & Transactional Mailer
 * Supports authenticated SMTP (mbox.freehostia.com) with clean PHP mail() fallback.
 */
declare(strict_types=1);

class UecMailer
{
    public static function sendHtml(array $cfg, string $to, string $subject, string $htmlBody): array
    {
        $from = $cfg['mail_from'] ?? 'noreply@uniqueeyecentreltd.com';
        $fromName = $cfg['mail_from_name'] ?? 'Unique Eye Centre Limited';

        // Try direct SMTP if configured with password
        if (!empty($cfg['smtp_host']) && !empty($cfg['smtp_pass'])) {
            $smtpOk = self::sendViaSmtp(
                (string)$cfg['smtp_host'],
                (int)($cfg['smtp_port'] ?? 587),
                (string)($cfg['smtp_user'] ?? $from),
                (string)$cfg['smtp_pass'],
                $from,
                $fromName,
                $to,
                $subject,
                $htmlBody
            );
            if ($smtpOk === true) {
                return ['sent' => true, 'transport' => 'smtp'];
            }
        }

        // Clean native PHP mail() (works automatically on Freehostia shared hosting!)
        $headers = [
            'MIME-Version: 1.0',
            'Content-Type: text/html; charset=UTF-8',
            "From: =?UTF-8?B?" . base64_encode($fromName) . "?= <$from>",
            "Reply-To: uniqueeyecustomerservice@gmail.com",
            'X-Mailer: UniqueEyeCentre-Platform/2.0'
        ];
        $ok = @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $htmlBody, implode("\r\n", $headers));
        return ['sent' => (bool)$ok, 'transport' => 'php-mail'];
    }

    private static function sendViaSmtp(
        string $host, int $port, string $user, string $pass,
        string $from, string $fromName, string $to, string $subject, string $html
    ): bool {
        $fp = @fsockopen(($port === 465 ? 'ssl://' : '') . $host, $port, $errno, $errstr, 8);
        if (!$fp) return false;
        stream_set_timeout($fp, 8);
        $read = static function () use ($fp): string {
            $out = '';
            while ($line = fgets($fp, 515)) {
                $out .= $line;
                if (isset($line[3]) && $line[3] === ' ') break;
            }
            return $out;
        };
        $cmd = static function (string $c) use ($fp, $read): string {
            fwrite($fp, $c . "\r\n");
            return $read();
        };

        $read();
        $cmd('EHLO uniqueeyecentreltd.com');
        if ($port === 587) {
            $resp = $cmd('STARTTLS');
            if (str_starts_with($resp, '220')) {
                @stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
                $cmd('EHLO uniqueeyecentreltd.com');
            }
        }
        $cmd('AUTH LOGIN');
        $cmd(base64_encode($user));
        $authResp = $cmd(base64_encode($pass));
        if (!str_starts_with($authResp, '235')) {
            fclose($fp);
            return false;
        }
        $cmd("MAIL FROM:<$from>");
        $cmd("RCPT TO:<$to>");
        $cmd('DATA');
        $msg  = "From: $fromName <$from>\r\n";
        $msg .= "To: <$to>\r\n";
        $msg .= "Subject: $subject\r\n";
        $msg .= "MIME-Version: 1.0\r\n";
        $msg .= "Content-Type: text/html; charset=UTF-8\r\n\r\n";
        $msg .= str_replace("\n.", "\n..", $html) . "\r\n.";
        $end = $cmd($msg);
        $cmd('QUIT');
        fclose($fp);
        return str_starts_with($end, '250');
    }

    public static function sendVerificationEmail(array $cfg, string $to, string $name, string $code, string $token): array
    {
        $siteUrl = rtrim((string)($cfg['site_url'] ?? 'https://uniqueeyecentreltd.com'), '/');
        $verifyLink = "$siteUrl/index.html?verify_email=" . urlencode($to) . "&verify_token=" . urlencode($token);
        $safeName = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
        $html = <<<HTML
<!doctype html><html><body style="font-family:Inter,Arial,sans-serif;background:#f4f7fc;padding:24px;color:#0a1633;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:18px;border:1px solid #dfe6f2;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#040d24,#122960);padding:24px 28px;color:#ffffff;">
      <div style="font-size:12px;letter-spacing:1.6px;text-transform:uppercase;color:#fda4af;font-weight:800;">UNIQUE EYE CENTRE LIMITED · EST. 1987</div>
      <h1 style="margin:8px 0 0;font-size:22px;">Verify Your Account Email</h1>
    </div>
    <div style="padding:26px 28px;">
      <p style="margin:0 0 14px;">Hello <strong>{$safeName}</strong>,</p>
      <p style="margin:0 0 18px;line-height:1.6;">Welcome to the Unique Eye Centre Limited digital platform. Enter the 6-digit security verification code below or tap the verification button to activate your account:</p>
      <div style="text-align:center;background:#f1f6ff;border:2px dashed #0e2457;border-radius:14px;padding:18px;margin:0 0 20px;">
        <div style="font-size:11px;font-weight:800;letter-spacing:1.5px;color:#4b5d7b;text-transform:uppercase;margin-bottom:6px;">VERIFICATION CODE (EXPIRES IN 30 MINUTES)</div>
        <div style="font-size:32px;font-weight:900;letter-spacing:8px;color:#d41e28;font-family:monospace;">{$code}</div>
      </div>
      <p style="text-align:center;margin:0 0 22px;">
        <a href="{$verifyLink}" style="display:inline-block;background:#d41e28;color:#ffffff;text-decoration:none;font-weight:800;padding:13px 26px;border-radius:999px;">Verify My Email Now →</a>
      </p>
      <p style="margin:0;font-size:12px;color:#64748b;line-height:1.6;">Victoria Island HQ: Suite 101, Edo House, Ahmadu Bello Way, Victoria Island, Lagos · Front Desk: 0805 619 9083 · Marketing: 0805 619 9086 / 0805 619 9078 · MD: 0803 346 6876.</p>
    </div>
  </div>
</body></html>
HTML;
        return self::sendHtml($cfg, $to, "Verify your Unique Eye Centre account — Code $code", $html);
    }
}
