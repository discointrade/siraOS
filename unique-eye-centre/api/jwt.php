<?php
/**
 * HS256 Signed JWT Engine + HttpOnly Cookie & Bearer Token Auth
 * Pure PHP 8.2 (zero external dependencies)
 */
declare(strict_types=1);

class UecJwt
{
    public static function b64uEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    public static function b64uDecode(string $data): string
    {
        $pad = strlen($data) % 4;
        if ($pad > 0) $data .= str_repeat('=', 4 - $pad);
        return (string) base64_decode(strtr($data, '-_', '+/'));
    }

    public static function sign(array $payload, string $secret, int $ttl = 43200): string
    {
        $now = time();
        $header = ['alg' => 'HS256', 'typ' => 'JWT'];
        $payload['iat'] = $now;
        $payload['exp'] = $now + $ttl;
        $payload['iss'] = 'uniqueeyecentreltd.com';

        $h = self::b64uEncode(json_encode($header, JSON_UNESCAPED_SLASHES));
        $p = self::b64uEncode(json_encode($payload, JSON_UNESCAPED_SLASHES));
        $sig = self::b64uEncode(hash_hmac('sha256', "$h.$p", $secret, true));
        return "$h.$p.$sig";
    }

    public static function verify(string $token, string $secret): ?array
    {
        $parts = explode('.', trim($token));
        if (count($parts) !== 3) return null;
        [$h, $p, $s] = $parts;
        $expected = self::b64uEncode(hash_hmac('sha256', "$h.$p", $secret, true));
        if (!hash_equals($expected, $s)) return null;

        $payload = json_decode(self::b64uDecode($p), true);
        if (!is_array($payload)) return null;
        if (isset($payload['exp']) && (int)$payload['exp'] < time()) return null;
        return $payload;
    }

    public static function extractToken(): ?string
    {
        $auth = $_SERVER['HTTP_AUTHORIZATION']
            ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
            ?? '';
        if (!$auth && function_exists('apache_request_headers')) {
            $hdrs = apache_request_headers();
            $auth = $hdrs['Authorization'] ?? $hdrs['authorization'] ?? '';
        }
        if (preg_match('/^Bearer\s+(.+)$/i', trim($auth), $m)) {
            return trim($m[1]);
        }
        if (!empty($_COOKIE['uec_jwt'])) {
            return (string) $_COOKIE['uec_jwt'];
        }
        return null;
    }

    public static function setAuthCookie(string $token, int $ttl = 43200): void
    {
        $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
        setcookie('uec_jwt', $token, [
            'expires'  => time() + $ttl,
            'path'     => '/',
            'secure'   => $isHttps,
            'httponly' => true,
            'samesite' => $isHttps ? 'None' : 'Lax'
        ]);
    }

    public static function clearAuthCookie(): void
    {
        $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
        setcookie('uec_jwt', '', [
            'expires'  => time() - 3600,
            'path'     => '/',
            'secure'   => $isHttps,
            'httponly' => true,
            'samesite' => $isHttps ? 'None' : 'Lax'
        ]);
    }
}
