<?php
/**
 * Unique Eye Centre Limited — Unified Production REST API (PHP 8.2 + MySQL 8.4 + HS256 JWT)
 * Handles:
 *  - Stealth Unified Login (Customers, Partners, Agents, Staff, Sub-Admin, Admin, MD Owner)
 *  - Secure Registration with Real Email Verification (6-digit OTP + Link)
 *  - @uniqueeyecentres.com Staff Account Provisioning
 *  - Live 74+ Row Inventory (S/N | DESCRIPTION | QUANTITY | UNIT PRICE | LINE TOTAL | BACKORDER LEAD TIME)
 *  - Native Excel (.xlsx / .csv) Import with Override or Merge + Auto Product Image Generation
 *  - Backorder-Enabled Order & Checkout Engine (quantity=0 OR ordered > stock)
 *  - 4-Branch Appointments, Advanced Directory (Branches/Staff/Suppliers/Agents/Partners)
 *  - MD Owner Exclusive Multi-Business Revenue & Executive Command API
 */
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';
require_once __DIR__ . '/jwt.php';
require_once __DIR__ . '/mailer.php';
require_once __DIR__ . '/xlsx_parser.php';

$cfg = UecDb::config();

// Strict CORS allowlist supporting uniqueeyecentres.com, GitHub Pages & all 3 Android APKs
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = $cfg['allowed_origins'] ?? [];
if ($origin && in_array($origin, $allowed, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
    header('Vary: Origin');
} else {
    header('Access-Control-Allow-Origin: *');
}
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

header('Content-Type: application/json; charset=UTF-8');

function jsonOut(array $data, int $code = 200): never
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function bodyJson(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) return $_POST ?: [];
    $dec = json_decode($raw, true);
    return is_array($dec) ? $dec : ($_POST ?: []);
}

function currentUser(array $cfg, mysqli $db): ?array
{
    $tok = UecJwt::extractToken();
    if (!$tok) return null;
    $claims = UecJwt::verify($tok, (string)$cfg['jwt_secret']);
    if (!$claims || empty($claims['uid'])) return null;

    $uid = (int)$claims['uid'];
    $stmt = $db->prepare("SELECT id, email, full_name, phone, organization, role, branch_id, license_no, invite_code, email_verified, status, hidden_root, permissions_json, last_login_at, created_at FROM uec_users WHERE id = ? LIMIT 1");
    if (!$stmt) return null;
    $stmt->bind_param('i', $uid);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row || $row['status'] !== 'active') return null;
    $row['hidden_root'] = (bool)($row['hidden_root'] ?? 0);
    $row['permissions'] = $row['permissions_json'] ? (json_decode($row['permissions_json'], true) ?: []) : [];
    unset($row['permissions_json']);
    return $row;
}

function requireAuth(array $cfg, mysqli $db): array
{
    $u = currentUser($cfg, $db);
    if (!$u) jsonOut(['ok' => false, 'error' => 'Authentication required. Please sign in.'], 401);
    return $u;
}

function requireRoles(array $cfg, mysqli $db, array $roles): array
{
    $u = requireAuth($cfg, $db);
    if (!in_array($u['role'], $roles, true)) {
        jsonOut(['ok' => false, 'error' => 'Insufficient authorization for this workspace action.'], 403);
    }
    return $u;
}

function portalRouteForRole(string $role): string
{
    return match ($role) {
        'md_owner' => 'admin?view=owner',
        'admin', 'sub_admin', 'staff' => 'admin',
        'partner_clinic' => 'vision-ai/partner',
        'agent' => 'orders?mode=agent',
        default => 'orders'
    };
}

// Resolve route cleanly from ?route= or PATH_INFO
$route = trim((string)($_GET['route'] ?? ''), '/');
if ($route === '' && !empty($_SERVER['PATH_INFO'])) {
    $route = trim((string)$_SERVER['PATH_INFO'], '/');
}
if ($route === '') {
    $uriPath = (string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    if (preg_match('#/api/(?:index\.php/)?(.+)$#', $uriPath, $m)) {
        $route = trim($m[1], '/');
    }
}
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

try {
    $db = UecDb::connect();
} catch (Throwable $e) {
    jsonOut(['ok' => false, 'error' => 'Database connection failed: ' . $e->getMessage()], 503);
}

try {
    /* =====================================================================
       HEALTH CHECK
       ===================================================================== */
    if ($route === '' || $route === 'health') {
        $invCount = (int)($db->query("SELECT COUNT(*) AS c FROM uec_inventory WHERE active=1")->fetch_assoc()['c'] ?? 0);
        $branchCount = (int)($db->query("SELECT COUNT(*) AS c FROM uec_branches WHERE active=1")->fetch_assoc()['c'] ?? 0);
        jsonOut([
            'ok' => true,
            'service' => 'Unique Eye Centre Limited Production API',
            'php' => PHP_VERSION,
            'mysql' => $db->server_info,
            'active_branches' => $branchCount,
            'active_inventory_items' => $invCount
        ]);
    }

    /* =====================================================================
       PUBLIC BOOTSTRAP (4 Official Branches, Live DB Inventory, Frames, Directory)
       ===================================================================== */
    if ($route === 'bootstrap' && $method === 'GET') {
        $branches = [];
        $resB = $db->query("SELECT * FROM uec_branches WHERE active=1 ORDER BY sort_order ASC");
        while ($b = $resB->fetch_assoc()) {
            $b['isHq'] = (bool)$b['is_hq'];
            $b['directPhones'] = json_decode((string)$b['direct_phones_json'], true) ?: [];
            $b['services'] = json_decode((string)$b['services_json'], true) ?: [];
            unset($b['direct_phones_json'], $b['services_json'], $b['is_hq']);
            $branches[] = $b;
        }

        $inventory = [];
        $resI = $db->query("SELECT * FROM uec_inventory WHERE active=1 ORDER BY sn ASC, id ASC");
        while ($i = $resI->fetch_assoc()) {
            $i['id'] = (int)$i['id'];
            $i['sn'] = (int)$i['sn'];
            $i['quantity'] = (int)$i['quantity'];
            $i['unit_price'] = (float)$i['unit_price'];
            $i['line_total'] = round($i['quantity'] * $i['unit_price'], 2);
            $i['allow_backorder'] = (bool)$i['allow_backorder'];
            $i['featured'] = (bool)$i['featured'];
            $inventory[] = $i;
        }

        $directory = [];
        $resD = $db->query("SELECT id, entry_type, name, title_or_role, organization, email, phone, location, specialty, avatar_url, verified FROM uec_directory ORDER BY sort_order ASC, id ASC");
        while ($d = $resD->fetch_assoc()) {
            $d['verified'] = (bool)$d['verified'];
            $directory[] = $d;
        }

        $me = currentUser($cfg, $db);

        jsonOut([
            'ok' => true,
            'user' => $me,
            'branches' => $branches,
            'inventory' => $inventory,
            'directory' => $directory,
            'stats' => [
                'branch_count' => count($branches),
                'inventory_count' => count($inventory),
                'stock_valuation_ngn' => array_reduce($inventory, static fn($c, $it) => $c + $it['line_total'], 0.0)
            ]
        ]);
    }

    /* =====================================================================
       AUTH: UNIFIED REGISTER (Customer, Partner Clinic, or Sub-Agent) + Email OTP
       ===================================================================== */
    if ($route === 'auth/register' && $method === 'POST') {
        $in = bodyJson();
        $email = strtolower(trim((string)($in['email'] ?? '')));
        $password = (string)($in['password'] ?? '');
        $fullName = trim((string)($in['full_name'] ?? ''));
        $phone = trim((string)($in['phone'] ?? ''));
        $org = trim((string)($in['organization'] ?? ''));
        $acctType = strtolower(trim((string)($in['account_type'] ?? 'customer')));
        $licenseNo = trim((string)($in['license_no'] ?? ''));

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonOut(['ok' => false, 'error' => 'Please enter a valid email address.'], 422);
        }
        if (strlen($password) < 8) {
            jsonOut(['ok' => false, 'error' => 'Password must be at least 8 characters long.'], 422);
        }
        if ($fullName === '' || $phone === '') {
            jsonOut(['ok' => false, 'error' => 'Full name and mobile phone number are required.'], 422);
        }

        // Prevent self-registration of internal staff/admin/MD roles publicly
        $allowedPublicRoles = ['customer', 'partner_clinic', 'agent'];
        $role = in_array($acctType, $allowedPublicRoles, true) ? $acctType : 'customer';

        $companyDomain = strtolower((string)($cfg['company_domain'] ?? 'uniqueeyecentres.com'));
        if (str_ends_with($email, '@' . $companyDomain)) {
            jsonOut(['ok' => false, 'error' => "Company @$companyDomain staff accounts are provisioned strictly by the MD or System Administrator."], 403);
        }

        $chk = $db->prepare("SELECT id FROM uec_users WHERE email = ? LIMIT 1");
        $chk->bind_param('s', $email);
        $chk->execute();
        if ($chk->get_result()->num_rows > 0) {
            $chk->close();
            jsonOut(['ok' => false, 'error' => 'An account with this email already exists. Please sign in instead.'], 409);
        }
        $chk->close();

        $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 11]);
        $code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $token = bin2hex(random_bytes(24));
        $expires = date('Y-m-d H:i:s', time() + 1800);
        $inviteCode = null;
        if ($role === 'partner_clinic') {
            $prefix = strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $org ?: $fullName) ?: 'CLN', 0, 3));
            $inviteCode = $prefix . '-' . random_int(1000, 9999);
        }

        $stmt = $db->prepare("INSERT INTO uec_users (email,password_hash,full_name,phone,organization,role,license_no,invite_code,email_verified,verify_code,verify_token,verify_expires_at,status) VALUES (?,?,?,?,?,?,?,?,0,?,?,?,'pending_verification')");
        $stmt->bind_param('sssssssssss', $email, $hash, $fullName, $phone, $org, $role, $licenseNo, $inviteCode, $code, $token, $expires);
        if (!$stmt->execute()) {
            jsonOut(['ok' => false, 'error' => 'Account registration failed.'], 500);
        }
        $stmt->close();

        $mailRes = UecMailer::sendVerificationEmail($cfg, $email, $fullName, $code, $token);
        UecDb::audit($db, $email, $role, "Registered new $role account (verification email dispatched via {$mailRes['transport']})");

        jsonOut([
            'ok' => true,
            'requires_verification' => true,
            'email' => $email,
            'role' => $role,
            'invite_code' => $inviteCode,
            'mail_sent' => $mailRes['sent'],
            'message' => 'Account created! A 6-digit verification code has been emailed to ' . $email . '. Enter it below to verify and activate your account.'
        ], 201);
    }

    /* =====================================================================
       AUTH: VERIFY EMAIL (6-digit code OR clickable verify_token) -> Issues JWT
       ===================================================================== */
    if ($route === 'auth/verify-email' && $method === 'POST') {
        $in = bodyJson();
        $email = strtolower(trim((string)($in['email'] ?? '')));
        $code = trim((string)($in['code'] ?? ''));
        $vtoken = trim((string)($in['verify_token'] ?? ''));

        if ($email === '' || ($code === '' && $vtoken === '')) {
            jsonOut(['ok' => false, 'error' => 'Email and verification code are required.'], 422);
        }

        $stmt = $db->prepare("SELECT * FROM uec_users WHERE email = ? LIMIT 1");
        $stmt->bind_param('s', $email);
        $stmt->execute();
        $u = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$u) jsonOut(['ok' => false, 'error' => 'Account not found.'], 404);
        if ((int)$u['email_verified'] === 1 && $u['status'] === 'active') {
            jsonOut(['ok' => true, 'already_verified' => true, 'message' => 'Email already verified. You may sign in now.']);
        }

        $validCode = ($code !== '' && $u['verify_code'] && hash_equals((string)$u['verify_code'], $code));
        $validTok = ($vtoken !== '' && $u['verify_token'] && hash_equals((string)$u['verify_token'], $vtoken));
        if (!$validCode && !$validTok) {
            jsonOut(['ok' => false, 'error' => 'Invalid verification code. Please check your inbox or request a new code.'], 400);
        }
        if ($u['verify_expires_at'] && strtotime((string)$u['verify_expires_at']) < time()) {
            jsonOut(['ok' => false, 'error' => 'Verification code expired. Tap Resend Code for a fresh code.'], 400);
        }

        $upd = $db->prepare("UPDATE uec_users SET email_verified=1, status='active', verify_code=NULL, verify_token=NULL, last_login_at=NOW() WHERE id=?");
        $uid = (int)$u['id'];
        $upd->bind_param('i', $uid);
        $upd->execute();
        $upd->close();

        // If Partner Clinic or Agent, register into directory automatically
        if (in_array($u['role'], ['partner_clinic', 'agent'], true)) {
            $dirType = $u['role'];
            $dName = $u['organization'] ?: $u['full_name'];
            $dRole = $u['role'] === 'partner_clinic' ? 'Verified Partner Clinic (Code ' . ($u['invite_code'] ?: 'LIVE') . ')' : 'Verified Sub-Agent';
            $stmtD = $db->prepare("INSERT INTO uec_directory (entry_type,name,title_or_role,organization,email,phone,location,specialty,verified,sort_order) VALUES (?,?,?,?,?,?,'Nigeria','Verified Portal Partner',1,35)");
            if ($stmtD) {
                $stmtD->bind_param('ssssss', $dirType, $dName, $dRole, $u['organization'], $u['email'], $u['phone']);
                $stmtD->execute();
                $stmtD->close();
            }
        }

        $jwt = UecJwt::sign(['uid' => $uid, 'email' => $u['email'], 'role' => $u['role']], (string)$cfg['jwt_secret'], (int)$cfg['jwt_ttl_seconds']);
        UecJwt::setAuthCookie($jwt, (int)$cfg['jwt_ttl_seconds']);
        UecDb::audit($db, $u['email'], $u['role'], 'Verified email & activated account');

        jsonOut([
            'ok' => true,
            'token' => $jwt,
            'redirect' => portalRouteForRole($u['role']),
            'user' => [
                'id' => $uid,
                'email' => $u['email'],
                'full_name' => $u['full_name'],
                'phone' => $u['phone'],
                'organization' => $u['organization'],
                'role' => $u['role'],
                'invite_code' => $u['invite_code'],
                'email_verified' => true
            ]
        ]);
    }

    /* =====================================================================
       AUTH: RESEND EMAIL VERIFICATION CODE
       ===================================================================== */
    if ($route === 'auth/resend-verification' && $method === 'POST') {
        $in = bodyJson();
        $email = strtolower(trim((string)($in['email'] ?? '')));
        $stmt = $db->prepare("SELECT id, full_name, email_verified FROM uec_users WHERE email=? LIMIT 1");
        $stmt->bind_param('s', $email);
        $stmt->execute();
        $u = $stmt->get_result()->fetch_assoc();
        $stmt->close();
        if (!$u) jsonOut(['ok' => false, 'error' => 'Account not found.'], 404);
        if ((int)$u['email_verified'] === 1) jsonOut(['ok' => true, 'message' => 'Email already verified.']);

        $code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $token = bin2hex(random_bytes(24));
        $expires = date('Y-m-d H:i:s', time() + 1800);
        $uid = (int)$u['id'];
        $upd = $db->prepare("UPDATE uec_users SET verify_code=?, verify_token=?, verify_expires_at=? WHERE id=?");
        $upd->bind_param('sssi', $code, $token, $expires, $uid);
        $upd->execute();
        $upd->close();

        UecMailer::sendVerificationEmail($cfg, $email, $u['full_name'], $code, $token);
        jsonOut(['ok' => true, 'message' => 'A fresh 6-digit verification code has been emailed to ' . $email]);
    }

    /* =====================================================================
       AUTH: SINGLE UNIFIED STEALTH LOGIN (Customers, Partners, Agents, Staff, Admin & MD Owner)
       ===================================================================== */
    if ($route === 'auth/login' && $method === 'POST') {
        $in = bodyJson();
        $email = strtolower(trim((string)($in['email'] ?? '')));
        $password = (string)($in['password'] ?? '');

        if ($email === '' || $password === '') {
            jsonOut(['ok' => false, 'error' => 'Email address and password are required.'], 422);
        }

        $stmt = $db->prepare("SELECT * FROM uec_users WHERE email = ? LIMIT 1");
        $stmt->bind_param('s', $email);
        $stmt->execute();
        $u = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$u || !password_verify($password, (string)$u['password_hash'])) {
            UecDb::audit($db, $email, 'guest', 'Failed sign-in attempt');
            jsonOut(['ok' => false, 'error' => 'Invalid email or password.'], 401);
        }

        if ($u['status'] === 'suspended') {
            jsonOut(['ok' => false, 'error' => 'This account is currently suspended. Contact Victoria Island HQ.'], 403);
        }

        if ((int)$u['email_verified'] !== 1 || $u['status'] === 'pending_verification') {
            jsonOut([
                'ok' => false,
                'requires_verification' => true,
                'email' => $email,
                'error' => 'Please verify your email address before signing in.'
            ], 403);
        }

        $uid = (int)$u['id'];
        $upd = $db->prepare("UPDATE uec_users SET last_login_at = NOW() WHERE id = ?");
        $upd->bind_param('i', $uid);
        $upd->execute();
        $upd->close();

        $jwt = UecJwt::sign(
            ['uid' => $uid, 'email' => $u['email'], 'role' => $u['role']],
            (string)$cfg['jwt_secret'],
            (int)$cfg['jwt_ttl_seconds']
        );
        UecJwt::setAuthCookie($jwt, (int)$cfg['jwt_ttl_seconds']);
        if (empty($u['hidden_root'])) {
            UecDb::audit($db, $u['email'], $u['role'], 'Authenticated via Unified JWT Login');
        }

        jsonOut([
            'ok' => true,
            'token' => $jwt,
            'redirect' => portalRouteForRole($u['role']),
            'user' => [
                'id' => $uid,
                'email' => $u['email'],
                'full_name' => $u['full_name'],
                'phone' => $u['phone'],
                'organization' => $u['organization'],
                'role' => $u['role'],
                'branch_id' => $u['branch_id'],
                'invite_code' => $u['invite_code'],
                'hidden_root' => (bool)($u['hidden_root'] ?? 0),
                'permissions' => $u['permissions_json'] ? (json_decode((string)$u['permissions_json'], true) ?: []) : []
            ]
        ]);
    }

    /* =====================================================================
       AUTH: UPDATE MY OWN LOGIN CREDENTIALS (Email / Name / Phone / Password)
       ===================================================================== */
    if ($route === 'auth/update-credentials' && $method === 'POST') {
        $me = requireAuth($cfg, $db);
        $in = bodyJson();
        $curPass = (string)($in['current_password'] ?? '');
        $newEmail = strtolower(trim((string)($in['new_email'] ?? $me['email'])));
        $newName = trim((string)($in['full_name'] ?? $me['full_name']));
        $newPhone = trim((string)($in['phone'] ?? $me['phone']));
        $newPass = (string)($in['new_password'] ?? '');

        if ($curPass === '') {
            jsonOut(['ok' => false, 'error' => 'Current password is required to update login credentials.'], 422);
        }
        $uid = (int)$me['id'];
        $st = $db->prepare("SELECT password_hash, hidden_root, role FROM uec_users WHERE id = ? LIMIT 1");
        $st->bind_param('i', $uid);
        $st->execute();
        $row = $st->get_result()->fetch_assoc();
        $st->close();
        if (!$row || !password_verify($curPass, (string)$row['password_hash'])) {
            jsonOut(['ok' => false, 'error' => 'Current password is incorrect.'], 401);
        }

        if (!filter_var($newEmail, FILTER_VALIDATE_EMAIL)) {
            jsonOut(['ok' => false, 'error' => 'Please enter a valid email address.'], 422);
        }
        $domain = strtolower((string)($cfg['company_domain'] ?? 'uniqueeyecentres.com'));
        $isHiddenRoot = !empty($row['hidden_root']);
        if (!$isHiddenRoot && in_array($row['role'], ['md_owner', 'admin', 'sub_admin', 'staff'], true) && !str_ends_with($newEmail, '@' . $domain)) {
            jsonOut(['ok' => false, 'error' => "Official company staff/admin logins must remain on @$domain."], 422);
        }
        if ($newPass !== '' && strlen($newPass) < 8) {
            jsonOut(['ok' => false, 'error' => 'New password must be at least 8 characters long.'], 422);
        }

        if ($newEmail !== $me['email']) {
            $chk = $db->prepare("SELECT id FROM uec_users WHERE email = ? AND id <> ? LIMIT 1");
            $chk->bind_param('si', $newEmail, $uid);
            $chk->execute();
            if ($chk->get_result()->num_rows > 0) {
                $chk->close();
                jsonOut(['ok' => false, 'error' => 'That email address is already assigned to another account.'], 409);
            }
            $chk->close();
        }

        $finalHash = $newPass !== '' ? password_hash($newPass, PASSWORD_BCRYPT, ['cost' => 11]) : (string)$row['password_hash'];
        $upd = $db->prepare("UPDATE uec_users SET email = ?, password_hash = ?, full_name = ?, phone = ? WHERE id = ?");
        $upd->bind_param('ssssi', $newEmail, $finalHash, $newName, $newPhone, $uid);
        $upd->execute();
        $upd->close();

        $jwt = UecJwt::sign(['uid' => $uid, 'email' => $newEmail, 'role' => $me['role']], (string)$cfg['jwt_secret'], (int)$cfg['jwt_ttl_seconds']);
        UecJwt::setAuthCookie($jwt, (int)$cfg['jwt_ttl_seconds']);
        if (!$isHiddenRoot) {
            UecDb::audit($db, $newEmail, $me['role'], 'Updated own admin/account login credentials');
        }

        jsonOut([
            'ok' => true,
            'token' => $jwt,
            'message' => 'Login credentials updated securely! Your active session has been refreshed.',
            'user' => array_merge($me, ['email' => $newEmail, 'full_name' => $newName, 'phone' => $newPhone])
        ]);
    }

    if ($route === 'auth/logout' && $method === 'POST') {
        $me = currentUser($cfg, $db);
        if ($me && empty($me['hidden_root'])) {
            UecDb::audit($db, (string)($me['email'] ?? ''), (string)($me['role'] ?? 'user'), 'Signed out cleanly');
        }
        UecJwt::clearAuthCookie();
        jsonOut(['ok' => true, 'message' => 'Signed out cleanly.']);
    }

    if ($route === 'auth/me' && $method === 'GET') {
        $me = currentUser($cfg, $db);
        jsonOut(['ok' => true, 'authenticated' => (bool)$me, 'user' => $me]);
    }

    /* =====================================================================
       INVENTORY: CRUD + EXCEL (.xlsx/.csv) IMPORT (Override or Merge) + EXPORT
       ===================================================================== */
    if ($route === 'inventory' && $method === 'GET') {
        $rows = [];
        $res = $db->query("SELECT * FROM uec_inventory WHERE active=1 ORDER BY sn ASC, id ASC");
        while ($r = $res->fetch_assoc()) {
            $r['id'] = (int)$r['id'];
            $r['sn'] = (int)$r['sn'];
            $r['quantity'] = (int)$r['quantity'];
            $r['unit_price'] = (float)$r['unit_price'];
            $r['line_total'] = round($r['quantity'] * $r['unit_price'], 2);
            $r['allow_backorder'] = (bool)$r['allow_backorder'];
            $r['featured'] = (bool)$r['featured'];
            $rows[] = $r;
        }
        jsonOut(['ok' => true, 'items' => $rows]);
    }

    if ($route === 'inventory' && $method === 'POST') {
        $actor = requireRoles($cfg, $db, ['md_owner', 'admin', 'sub_admin']);
        $in = bodyJson();
        $id = isset($in['id']) ? (int)$in['id'] : 0;
        $desc = trim((string)($in['description'] ?? ''));
        if ($desc === '') jsonOut(['ok' => false, 'error' => 'DESCRIPTION is required.'], 422);

        $qty = max(0, (int)($in['quantity'] ?? 0));
        $unitPrice = max(0, (float)($in['unit_price'] ?? 0));
        $lineTotal = round($qty * $unitPrice, 2);
        [$infCat, $infBrand] = UecExcelParser::inferCategoryAndBrand($desc);
        $cat = trim((string)($in['category'] ?? '')) ?: $infCat;
        $brand = trim((string)($in['brand'] ?? '')) ?: $infBrand;
        $leadTime = trim((string)($in['backorder_lead_time'] ?? '')) ?: UecExcelParser::defaultLeadTime($unitPrice, $cat);
        $allowBo = isset($in['allow_backorder']) ? (int)(bool)$in['allow_backorder'] : 1;
        $featured = isset($in['featured']) ? (int)(bool)$in['featured'] : 0;
        $shortDesc = trim((string)($in['short_desc'] ?? '')) ?: "Unique Eye Centre Limited authentic ophthalmic stock ($brand).";

        if ($id > 0) {
            $img = trim((string)($in['image_url'] ?? ''));
            if ($img === '') {
                $img = 'api/product-image.php?name=' . rawurlencode($desc) . '&brand=' . rawurlencode($brand) . '&cat=' . rawurlencode($cat);
            }
            $stmt = $db->prepare("UPDATE uec_inventory SET description=?, quantity=?, unit_price=?, line_total=?, category=?, brand=?, backorder_lead_time=?, allow_backorder=?, featured=?, short_desc=?, image_url=? WHERE id=?");
            $stmt->bind_param('siddsssiissi', $desc, $qty, $unitPrice, $lineTotal, $cat, $brand, $leadTime, $allowBo, $featured, $shortDesc, $img, $id);
            $stmt->execute();
            $stmt->close();
            UecDb::audit($db, $actor['email'], $actor['role'], "Updated inventory #$id ($desc · Qty $qty · Backorder $leadTime)");
            jsonOut(['ok' => true, 'id' => $id, 'message' => 'Inventory item updated in MySQL database.']);
        } else {
            $maxSn = (int)($db->query("SELECT COALESCE(MAX(sn),0) AS m FROM uec_inventory")->fetch_assoc()['m'] ?? 0) + 1;
            $sn = isset($in['sn']) && (int)$in['sn'] > 0 ? (int)$in['sn'] : $maxSn;
            $slug = preg_replace('/[^A-Z0-9]+/', '', strtoupper($desc));
            $sku = trim((string)($in['sku'] ?? '')) ?: ('UEC-' . str_pad((string)$sn, 3, '0', STR_PAD_LEFT) . '-' . substr($slug ?: 'ITEM', 0, 6) . '-' . random_int(10, 99));
            $img = trim((string)($in['image_url'] ?? '')) ?: ('api/product-image.php?name=' . rawurlencode($desc) . '&brand=' . rawurlencode($brand) . '&cat=' . rawurlencode($cat) . '&sku=' . rawurlencode($sku));

            $stmt = $db->prepare("INSERT INTO uec_inventory (sn,sku,description,quantity,unit_price,line_total,category,brand,image_url,short_desc,allow_backorder,backorder_lead_time,featured,active) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)");
            $stmt->bind_param('issiddssssisi', $sn, $sku, $desc, $qty, $unitPrice, $lineTotal, $cat, $brand, $img, $shortDesc, $allowBo, $leadTime, $featured);
            $stmt->execute();
            $newId = (int)$db->insert_id;
            $stmt->close();
            UecDb::audit($db, $actor['email'], $actor['role'], "Added inventory item $desc (SKU $sku) with auto-generated image");
            jsonOut(['ok' => true, 'id' => $newId, 'sku' => $sku, 'image_url' => $img, 'message' => 'Product added to database with auto-generated product image!'], 201);
        }
    }

    if ($route === 'inventory/upload-image' && $method === 'POST') {
        $actor = requireRoles($cfg, $db, ['md_owner', 'admin', 'sub_admin']);
        $id = 0; $sku = ''; $desc = ''; $updateDb = true; $rawBytes = ''; $ext = 'jpg';
        if (!empty($_FILES['file']) && $_FILES['file']['error'] === UPLOAD_ERR_OK) {
            $id = (int)($_POST['id'] ?? 0);
            $sku = trim((string)($_POST['sku'] ?? ''));
            $desc = trim((string)($_POST['description'] ?? ''));
            $updateDb = (($_POST['update_db'] ?? '1') !== '0');
            $rawBytes = (string)file_get_contents($_FILES['file']['tmp_name']);
            $mime = mime_content_type($_FILES['file']['tmp_name']) ?: (string)($_FILES['file']['type'] ?? 'image/jpeg');
            $ext = match (strtolower($mime)) { 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif', default => 'jpg' };
        } else {
            $in = bodyJson();
            $id = (int)($in['id'] ?? 0);
            $sku = trim((string)($in['sku'] ?? ''));
            $desc = trim((string)($in['description'] ?? ''));
            $updateDb = ($in['update_db'] ?? true) !== false;
            $rawB64 = trim((string)($in['image_b64'] ?? $in['data_url'] ?? ''));
            if (preg_match('#^data:image/([a-z0-9.+-]+);base64,(.+)$#i', $rawB64, $m)) {
                $sub = strtolower($m[1]);
                $ext = in_array($sub, ['png', 'webp', 'gif'], true) ? $sub : 'jpg';
                $rawBytes = (string)base64_decode(preg_replace('/\s+/', '', $m[2]), true);
            }
        }
        if ($rawBytes === '' || strlen($rawBytes) > 4500000) {
            jsonOut(['ok' => false, 'error' => 'Please upload a valid product image under 4.5 MB.'], 422);
        }
        $uploadDir = dirname(__DIR__) . '/media/uploads';
        if (!is_dir($uploadDir)) @mkdir($uploadDir, 0755, true);
        $safeSku = preg_replace('/[^A-Za-z0-9_-]+/', '', $sku ?: ('item-' . ($id ?: time())));
        $fname = $safeSku . '-' . time() . '.' . $ext;
        file_put_contents($uploadDir . '/' . $fname, $rawBytes);
        $relUrl = 'media/uploads/' . $fname;
        if ($id > 0 && $updateDb) {
            $stmt = $db->prepare("UPDATE uec_inventory SET image_url=? WHERE id=?");
            $stmt->bind_param('si', $relUrl, $id);
            $stmt->execute();
            $stmt->close();
        }
        UecDb::audit($db, $actor['email'], $actor['role'], "Uploaded manual local product photo ($fname) for #$id $desc");
        jsonOut(['ok' => true, 'id' => $id, 'sku' => $safeSku, 'image_url' => $relUrl, 'source' => 'manual-local-upload', 'message' => 'Product photo uploaded from local folder!']);
    }

    if ($route === 'inventory/delete' && $method === 'POST') {
        $actor = requireRoles($cfg, $db, ['md_owner', 'admin']);
        $in = bodyJson();
        $id = (int)($in['id'] ?? 0);
        if ($id <= 0) jsonOut(['ok' => false, 'error' => 'Invalid inventory ID.'], 422);
        $stmt = $db->prepare("DELETE FROM uec_inventory WHERE id=?");
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $stmt->close();
        UecDb::audit($db, $actor['email'], $actor['role'], "Deleted inventory item #$id");
        jsonOut(['ok' => true]);
    }

    if ($route === 'inventory/import-excel' && $method === 'POST') {
        $actor = requireRoles($cfg, $db, ['md_owner', 'admin', 'sub_admin']);
        if (empty($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
            jsonOut(['ok' => false, 'error' => 'Please upload a valid .xlsx or .csv stock inventory file.'], 422);
        }
        $mode = strtolower(trim((string)($_POST['mode'] ?? 'override'))); // override | merge
        $defaultLead = trim((string)($_POST['default_backorder_lead'] ?? ''));

        $parsed = UecExcelParser::parseFile((string)$_FILES['file']['tmp_name'], (string)$_FILES['file']['name']);
        if (empty($parsed)) {
            jsonOut(['ok' => false, 'error' => 'No valid inventory rows detected. Ensure columns include S/N, DESCRIPTION, QUANTITY, UNIT PRICE.'], 422);
        }

        $db->begin_transaction();
        try {
            if ($mode === 'override') {
                // Override existing equipment/stock rows (preserve optical_frames shelf unless Excel includes frames)
                $keepFrames = (($_POST['keep_optical_rack'] ?? '1') === '1');
                if ($keepFrames) {
                    $db->query("DELETE FROM uec_inventory WHERE category <> 'optical_frames'");
                } else {
                    $db->query("DELETE FROM uec_inventory");
                }
            }

            $inserted = 0;
            $updated = 0;
            $totalVal = 0.0;

            foreach ($parsed as $row) {
                $desc = $row['description'];
                $qty = (int)$row['quantity'];
                $price = (float)$row['unit_price'];
                $lineTotal = round($qty * $price, 2);
                $totalVal += $lineTotal;
                $cat = $row['category'];
                $brand = $row['brand'];
                $lead = $defaultLead !== '' ? $defaultLead : $row['backorder_lead_time'];
                $sn = (int)$row['sn'];
                $sku = $row['sku'];
                $img = 'api/product-image.php?name=' . rawurlencode($desc) . '&brand=' . rawurlencode($brand) . '&cat=' . rawurlencode($cat) . '&sku=' . rawurlencode($sku);
                $shortDesc = "Imported stock item ($brand) · S/N #$sn · Backorder Lead Time: $lead.";

                if ($mode === 'merge') {
                    $chk = $db->prepare("SELECT id FROM uec_inventory WHERE UPPER(description) = UPPER(?) LIMIT 1");
                    $chk->bind_param('s', $desc);
                    $chk->execute();
                    $ex = $chk->get_result()->fetch_assoc();
                    $chk->close();
                    if ($ex) {
                        $exId = (int)$ex['id'];
                        $upd = $db->prepare("UPDATE uec_inventory SET quantity=?, unit_price=?, line_total=?, backorder_lead_time=?, category=?, brand=?, active=1 WHERE id=?");
                        $upd->bind_param('iddsssi', $qty, $price, $lineTotal, $lead, $cat, $brand, $exId);
                        $upd->execute();
                        $upd->close();
                        $updated++;
                        continue;
                    }
                    $sku .= '-' . random_int(10, 99);
                }

                $ins = $db->prepare("INSERT INTO uec_inventory (sn,sku,description,quantity,unit_price,line_total,category,brand,image_url,short_desc,allow_backorder,backorder_lead_time,featured,active) VALUES (?,?,?,?,?,?,?,?,?,?,1,?,0,1)");
                $ins->bind_param('issiddsssss', $sn, $sku, $desc, $qty, $price, $lineTotal, $cat, $brand, $img, $shortDesc, $lead);
                $ins->execute();
                $ins->close();
                $inserted++;
            }

            $db->commit();
            UecDb::audit($db, $actor['email'], $actor['role'], "Excel inventory import ($mode): $inserted inserted, $updated updated, valuation ₦" . number_format($totalVal));
            jsonOut([
                'ok' => true,
                'mode' => $mode,
                'rows_processed' => count($parsed),
                'inserted' => $inserted,
                'updated' => $updated,
                'total_valuation_ngn' => $totalVal,
                'message' => "Successfully imported " . count($parsed) . " items ($mode mode) with auto-generated product images!"
            ]);
        } catch (Throwable $e) {
            $db->rollback();
            jsonOut(['ok' => false, 'error' => 'Import transaction failed: ' . $e->getMessage()], 500);
        }
    }

    if ($route === 'inventory/export-csv' && $method === 'GET') {
        header('Content-Type: text/csv; charset=UTF-8');
        header('Content-Disposition: attachment; filename="UniqueEyeCentre-Stock-Inventory-Report.csv"');
        $out = fopen('php://output', 'wb');
        fputcsv($out, ['S/N', 'DESCRIPTION', 'QUANTITY', 'UNIT PRICE', 'LINE TOTAL', 'BACKORDER LEAD TIME', 'CATEGORY', 'BRAND']);
        $res = $db->query("SELECT sn, description, quantity, unit_price, line_total, backorder_lead_time, category, brand FROM uec_inventory WHERE active=1 ORDER BY sn ASC, id ASC");
        while ($r = $res->fetch_assoc()) {
            fputcsv($out, [$r['sn'], $r['description'], $r['quantity'], $r['unit_price'], round((float)$r['quantity'] * (float)$r['unit_price'], 2), $r['backorder_lead_time'], $r['category'], $r['brand']]);
        }
        fclose($out);
        exit;
    }

    /* =====================================================================
       ORDERS: BACKORDER-AWARE CHECKOUT & ORDER TRACKING
       ===================================================================== */
    if ($route === 'orders' && $method === 'POST') {
        $in = bodyJson();
        $me = currentUser($cfg, $db);
        $items = $in['items'] ?? [];
        if (!is_array($items) || empty($items)) {
            jsonOut(['ok' => false, 'error' => 'Cart is empty.'], 422);
        }

        $custName = trim((string)($in['customer'] ?? ($me['full_name'] ?? '')));
        $email = strtolower(trim((string)($in['email'] ?? ($me['email'] ?? ''))));
        $phone = trim((string)($in['phone'] ?? ($me['phone'] ?? '')));
        $org = trim((string)($in['org'] ?? ($me['organization'] ?? '')));
        $address = trim((string)($in['address'] ?? ''));
        $state = trim((string)($in['state'] ?? 'Lagos'));
        $gateway = trim((string)($in['gateway'] ?? 'Paystack'));
        $currency = trim((string)($in['currency'] ?? 'NGN'));
        $shippingNgn = max(0, (float)($in['shipping_ngn'] ?? 0));
        $vatNgn = max(0, (float)($in['vat_ngn'] ?? 0));
        $notes = trim((string)($in['notes'] ?? ''));

        if ($custName === '' || $phone === '' || $address === '') {
            jsonOut(['ok' => false, 'error' => 'Customer name, phone, and delivery address are required.'], 422);
        }

        $db->begin_transaction();
        try {
            $subtotal = 0.0;
            $hasBackorder = 0;
            $boNotes = [];
            $resolvedLines = [];

            foreach ($items as $it) {
                $qtyReq = max(1, (int)($it['qty'] ?? 1));
                $invId = (int)($it['id'] ?? 0);
                $sku = trim((string)($it['sku'] ?? ''));
                $invRow = null;
                if ($invId > 0) {
                    $st = $db->prepare("SELECT * FROM uec_inventory WHERE id=? LIMIT 1 FOR UPDATE");
                    $st->bind_param('i', $invId);
                    $st->execute();
                    $invRow = $st->get_result()->fetch_assoc();
                    $st->close();
                } elseif ($sku !== '') {
                    $st = $db->prepare("SELECT * FROM uec_inventory WHERE sku=? LIMIT 1 FOR UPDATE");
                    $st->bind_param('s', $sku);
                    $st->execute();
                    $invRow = $st->get_result()->fetch_assoc();
                    $st->close();
                }

                if ($invRow) {
                    $avail = max(0, (int)$invRow['quantity']);
                    $inStockQty = min($avail, $qtyReq);
                    $boQty = max(0, $qtyReq - $avail);
                    $uPrice = (float)$invRow['unit_price'];
                    $lead = (string)$invRow['backorder_lead_time'];
                    $desc = (string)$invRow['description'];
                    $sku = (string)$invRow['sku'];
                    $invId = (int)$invRow['id'];

                    // Deduct only available in-stock units; remaining units logged cleanly as Backorder!
                    $newQty = max(0, $avail - $inStockQty);
                    $newLineTotal = round($newQty * $uPrice, 2);
                    $up = $db->prepare("UPDATE uec_inventory SET quantity=?, line_total=? WHERE id=?");
                    $up->bind_param('idi', $newQty, $newLineTotal, $invId);
                    $up->execute();
                    $up->close();

                    if ($boQty > 0) {
                        $hasBackorder = 1;
                        $boNotes[] = "{$desc}: {$boQty} on Backorder (Est. {$lead})";
                    }
                    $lTot = round($qtyReq * $uPrice, 2);
                    $subtotal += $lTot;
                    $resolvedLines[] = [$invId, $sku, $desc, $qtyReq, $inStockQty, $boQty, $lead, $uPrice, $lTot];
                } else {
                    $uPrice = max(0, (float)($it['priceNgn'] ?? $it['unit_price'] ?? 0));
                    $desc = trim((string)($it['name'] ?? $it['description'] ?? 'Ophthalmic Item'));
                    $lTot = round($qtyReq * $uPrice, 2);
                    $subtotal += $lTot;
                    $resolvedLines[] = [null, $sku ?: 'CUSTOM', $desc, $qtyReq, $qtyReq, 0, '', $uPrice, $lTot];
                }
            }

            $totalNgn = round($subtotal + $shippingNgn + $vatNgn, 2);
            $orderRef = 'UEC-' . date('Ymd') . '-' . random_int(1000, 9999);
            $status = $hasBackorder ? 'Confirmed · Includes Backorder' : 'Confirmed · Processing Dispatch';
            $boSummary = implode(' | ', array_slice($boNotes, 0, 5));
            $uid = $me ? (int)$me['id'] : null;

            $stmtO = $db->prepare("INSERT INTO uec_orders (order_ref,user_id,customer_name,organization,email,phone,address,delivery_state,gateway,currency,subtotal_ngn,shipping_ngn,vat_ngn,total_ngn,has_backorder,backorder_summary,status,notes) VALUES (?,?,?,?,?,?,?,?,?,?, ?,?,?,?, ?,?,?,?)");
            $stmtO->bind_param('sissssssssddddisss', $orderRef, $uid, $custName, $org, $email, $phone, $address, $state, $gateway, $currency, $subtotal, $shippingNgn, $vatNgn, $totalNgn, $hasBackorder, $boSummary, $status, $notes);
            $stmtO->execute();
            $orderId = (int)$db->insert_id;
            $stmtO->close();

            $stmtL = $db->prepare("INSERT INTO uec_order_items (order_id,inventory_id,sku,description,qty_ordered,qty_in_stock,qty_backorder,backorder_lead_time,unit_price,line_total) VALUES (?,?,?,?,?,?,?,?,?,?)");
            foreach ($resolvedLines as $ln) {
                $stmtL->bind_param('iissiiisdd', $orderId, $ln[0], $ln[1], $ln[2], $ln[3], $ln[4], $ln[5], $ln[6], $ln[7], $ln[8]);
                $stmtL->execute();
            }
            $stmtL->close();

            $db->commit();
            UecDb::audit($db, $email ?: 'guest', $me['role'] ?? 'customer', "Placed order $orderRef (₦" . number_format($totalNgn) . ($hasBackorder ? ' · Backorder Included' : '') . ")");

            jsonOut([
                'ok' => true,
                'order_ref' => $orderRef,
                'status' => $status,
                'has_backorder' => (bool)$hasBackorder,
                'backorder_summary' => $boSummary,
                'total_ngn' => $totalNgn,
                'lines' => array_map(static fn($l) => [
                    'sku' => $l[1], 'description' => $l[2], 'qty_ordered' => $l[3],
                    'qty_in_stock' => $l[4], 'qty_backorder' => $l[5],
                    'backorder_lead_time' => $l[6], 'unit_price' => $l[7], 'line_total' => $l[8]
                ], $resolvedLines)
            ], 201);
        } catch (Throwable $e) {
            $db->rollback();
            jsonOut(['ok' => false, 'error' => 'Order processing failed: ' . $e->getMessage()], 500);
        }
    }

    if ($route === 'orders' && $method === 'GET') {
        $ref = trim((string)($_GET['ref'] ?? ''));
        $me = currentUser($cfg, $db);

        if ($ref !== '') {
            $st = $db->prepare("SELECT * FROM uec_orders WHERE order_ref = ? LIMIT 1");
            $st->bind_param('s', $ref);
            $st->execute();
            $ord = $st->get_result()->fetch_assoc();
            $st->close();
            if (!$ord) jsonOut(['ok' => false, 'error' => 'Order reference not found.'], 404);
            $itRes = $db->query("SELECT * FROM uec_order_items WHERE order_id = " . (int)$ord['id']);
            $ord['items'] = $itRes ? $itRes->fetch_all(MYSQLI_ASSOC) : [];
            jsonOut(['ok' => true, 'orders' => [$ord]]);
        }

        if (!$me) jsonOut(['ok' => false, 'error' => 'Sign in to view your orders or pass ?ref=UEC-...'], 401);

        if (in_array($me['role'], ['md_owner', 'admin', 'sub_admin', 'staff'], true)) {
            $res = $db->query("SELECT * FROM uec_orders ORDER BY id DESC LIMIT 100");
        } else {
            $st = $db->prepare("SELECT * FROM uec_orders WHERE user_id = ? OR email = ? ORDER BY id DESC LIMIT 50");
            $uid = (int)$me['id'];
            $st->bind_param('is', $uid, $me['email']);
            $st->execute();
            $res = $st->get_result();
        }
        $orders = [];
        while ($row = $res->fetch_assoc()) {
            $itRes = $db->query("SELECT * FROM uec_order_items WHERE order_id = " . (int)$row['id']);
            $row['items'] = $itRes ? $itRes->fetch_all(MYSQLI_ASSOC) : [];
            $orders[] = $row;
        }
        jsonOut(['ok' => true, 'orders' => $orders]);
    }

    /* =====================================================================
       APPOINTMENTS (4 Official Branches + Virtual / On-Site)
       ===================================================================== */
    if ($route === 'appointments' && $method === 'POST') {
        $in = bodyJson();
        $me = currentUser($cfg, $db);
        $name = trim((string)($in['name'] ?? ($me['full_name'] ?? '')));
        $phone = trim((string)($in['phone'] ?? ($me['phone'] ?? '')));
        $email = strtolower(trim((string)($in['email'] ?? ($me['email'] ?? ''))));
        $org = trim((string)($in['org'] ?? ($me['organization'] ?? '')));
        $service = trim((string)($in['service'] ?? 'Comprehensive Eye Checkup'));
        $branch = trim((string)($in['branch'] ?? 'Victoria Island Flagship HQ'));
        $date = trim((string)($in['date'] ?? date('Y-m-d')));
        $time = trim((string)($in['time'] ?? '10:30 AM'));
        $mode = trim((string)($in['mode'] ?? 'In-Clinic'));
        $hmo = trim((string)($in['hmo'] ?? ''));
        $notes = trim((string)($in['notes'] ?? ''));

        if ($name === '' || $phone === '') jsonOut(['ok' => false, 'error' => 'Full name and phone are required.'], 422);

        $ref = 'UEC-APT-' . random_int(10000, 99999);
        $uid = $me ? (int)$me['id'] : null;
        $stmt = $db->prepare("INSERT INTO uec_appointments (booking_ref,user_id,full_name,organization,email,phone,service_name,branch_name,visit_date,visit_time,visit_mode,hmo_provider,notes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->bind_param('sisssssssssss', $ref, $uid, $name, $org, $email, $phone, $service, $branch, $date, $time, $mode, $hmo, $notes);
        $stmt->execute();
        $stmt->close();

        UecDb::audit($db, $email ?: $phone, $me['role'] ?? 'customer', "Booked appointment $ref at $branch ($date $time)");
        jsonOut(['ok' => true, 'booking_ref' => $ref, 'status' => 'Confirmed'], 201);
    }

    if ($route === 'appointments' && $method === 'GET') {
        $ref = trim((string)($_GET['ref'] ?? ''));
        if ($ref !== '') {
            $st = $db->prepare("SELECT * FROM uec_appointments WHERE booking_ref = ? LIMIT 1");
            $st->bind_param('s', $ref);
            $st->execute();
            $row = $st->get_result()->fetch_assoc();
            $st->close();
            jsonOut(['ok' => true, 'appointments' => $row ? [$row] : []]);
        }
        $me = requireAuth($cfg, $db);
        if (in_array($me['role'], ['md_owner', 'admin', 'sub_admin', 'staff'], true)) {
            $rows = $db->query("SELECT * FROM uec_appointments ORDER BY id DESC LIMIT 100")->fetch_all(MYSQLI_ASSOC);
        } else {
            $st = $db->prepare("SELECT * FROM uec_appointments WHERE user_id = ? OR email = ? ORDER BY id DESC LIMIT 50");
            $uid = (int)$me['id'];
            $st->bind_param('is', $uid, $me['email']);
            $st->execute();
            $rows = $st->get_result()->fetch_all(MYSQLI_ASSOC);
            $st->close();
        }
        jsonOut(['ok' => true, 'appointments' => $rows]);
    }

    /* =====================================================================
       STAFF & USER MANAGEMENT (Enforces @uniqueeyecentres.com + Strictly Hides hidden_root=1!)
       ===================================================================== */
    if ($route === 'staff' && $method === 'GET') {
        requireRoles($cfg, $db, ['md_owner', 'admin']);
        $rows = $db->query("SELECT id, email, full_name, phone, organization, role, branch_id, license_no, invite_code, email_verified, status, last_login_at, created_at FROM uec_users WHERE hidden_root = 0 ORDER BY FIELD(role,'md_owner','admin','sub_admin','staff','partner_clinic','agent','customer'), id ASC")->fetch_all(MYSQLI_ASSOC);
        jsonOut(['ok' => true, 'users' => $rows]);
    }

    if ($route === 'staff/update' && $method === 'POST') {
        $actor = requireRoles($cfg, $db, ['md_owner', 'admin']);
        $in = bodyJson();
        $targetId = (int)($in['id'] ?? 0);
        if ($targetId <= 0) jsonOut(['ok' => false, 'error' => 'Valid account ID required.'], 422);

        $st = $db->prepare("SELECT id, email, full_name, phone, role, branch_id, status, hidden_root FROM uec_users WHERE id = ? LIMIT 1");
        $st->bind_param('i', $targetId);
        $st->execute();
        $target = $st->get_result()->fetch_assoc();
        $st->close();
        if (!$target || !empty($target['hidden_root'])) {
            jsonOut(['ok' => false, 'error' => 'Account not found.'], 404);
        }
        if ($target['role'] === 'md_owner' && $actor['role'] !== 'md_owner') {
            jsonOut(['ok' => false, 'error' => 'Only the MD Owner can modify the Managing Director account.'], 403);
        }

        $email = strtolower(trim((string)($in['email'] ?? $target['email'])));
        $fullName = trim((string)($in['full_name'] ?? $target['full_name']));
        $phone = trim((string)($in['phone'] ?? $target['phone']));
        $role = strtolower(trim((string)($in['role'] ?? $target['role'])));
        $branchId = trim((string)($in['branch_id'] ?? ($target['branch_id'] ?? 'vi-hq')));
        $status = strtolower(trim((string)($in['status'] ?? $target['status'])));
        $newPass = (string)($in['new_password'] ?? '');

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonOut(['ok' => false, 'error' => 'Invalid email address.'], 422);
        }
        $allowedRoles = $actor['role'] === 'md_owner'
            ? ['md_owner', 'admin', 'sub_admin', 'staff', 'partner_clinic', 'agent', 'customer']
            : ['sub_admin', 'staff', 'partner_clinic', 'agent', 'customer'];
        if ($target['role'] === 'admin' && $actor['role'] === 'admin') {
            $allowedRoles[] = 'admin';
        }
        if (!in_array($role, $allowedRoles, true)) {
            jsonOut(['ok' => false, 'error' => 'You are not authorized to assign that role.'], 403);
        }
        $domain = strtolower((string)($cfg['company_domain'] ?? 'uniqueeyecentres.com'));
        if (in_array($role, ['md_owner', 'admin', 'sub_admin', 'staff'], true) && !str_ends_with($email, '@' . $domain)) {
            jsonOut(['ok' => false, 'error' => "Staff & Admin accounts must use an @$domain email address."], 422);
        }
        if (!in_array($status, ['active', 'pending_verification', 'suspended'], true)) {
            $status = 'active';
        }
        if ($newPass !== '' && strlen($newPass) < 8) {
            jsonOut(['ok' => false, 'error' => 'New password must be at least 8 characters.'], 422);
        }

        if ($newPass !== '') {
            $hash = password_hash($newPass, PASSWORD_BCRYPT, ['cost' => 11]);
            $upd = $db->prepare("UPDATE uec_users SET email=?, password_hash=?, full_name=?, phone=?, role=?, branch_id=?, status=? WHERE id=? AND hidden_root=0");
            $upd->bind_param('sssssssi', $email, $hash, $fullName, $phone, $role, $branchId, $status, $targetId);
        } else {
            $upd = $db->prepare("UPDATE uec_users SET email=?, full_name=?, phone=?, role=?, branch_id=?, status=? WHERE id=? AND hidden_root=0");
            $upd->bind_param('ssssssi', $email, $fullName, $phone, $role, $branchId, $status, $targetId);
        }
        if (!$upd->execute()) {
            jsonOut(['ok' => false, 'error' => 'Update failed (email may already be in use).'], 409);
        }
        $upd->close();

        if (empty($actor['hidden_root'])) {
            UecDb::audit($db, $actor['email'], $actor['role'], "Updated account #$targetId ($email · $role · $status)");
        }
        jsonOut(['ok' => true, 'message' => "Account $email updated securely!"]);
    }

    if ($route === 'staff' && $method === 'POST') {
        $actor = requireRoles($cfg, $db, ['md_owner', 'admin']);
        $in = bodyJson();
        $email = strtolower(trim((string)($in['email'] ?? '')));
        $fullName = trim((string)($in['full_name'] ?? ''));
        $phone = trim((string)($in['phone'] ?? ''));
        $role = strtolower(trim((string)($in['role'] ?? 'staff')));
        $branchId = trim((string)($in['branch_id'] ?? 'vi-hq'));
        $password = (string)($in['password'] ?? '');

        if (!in_array($role, ['staff', 'sub_admin', 'admin'], true)) {
            jsonOut(['ok' => false, 'error' => 'Invalid staff role selected.'], 422);
        }
        if ($role === 'admin' && $actor['role'] !== 'md_owner') {
            jsonOut(['ok' => false, 'error' => 'Only the MD Owner can provision System Admin accounts.'], 403);
        }
        $domain = strtolower((string)($cfg['company_domain'] ?? 'uniqueeyecentres.com'));
        if (!str_ends_with($email, '@' . $domain)) {
            jsonOut(['ok' => false, 'error' => "All staff accounts MUST use an official @$domain company email address."], 422);
        }
        if (strlen($password) < 8) {
            jsonOut(['ok' => false, 'error' => 'Staff password must be at least 8 characters.'], 422);
        }

        $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 11]);
        $org = 'Unique Eye Centre Limited';
        $stmt = $db->prepare("INSERT INTO uec_users (email,password_hash,full_name,phone,organization,role,branch_id,invite_code,email_verified,status) VALUES (?,?,?,?,?,?,?,'UEC-1987',1,'active')");
        $stmt->bind_param('sssssss', $email, $hash, $fullName, $phone, $org, $role, $branchId);
        if (!$stmt->execute()) {
            jsonOut(['ok' => false, 'error' => 'Email already registered or invalid input.'], 409);
        }
        $stmt->close();

        // Sync to staff directory automatically
        $stmtD = $db->prepare("INSERT INTO uec_directory (entry_type,name,title_or_role,organization,email,phone,location,specialty,verified,sort_order) VALUES ('staff',?,?,'Unique Eye Centre Limited',?,?,?,'Authorized Staff Member',1,9)");
        if ($stmtD) {
            $roleLbl = strtoupper(str_replace('_', ' ', $role));
            $stmtD->bind_param('sssss', $fullName, $roleLbl, $email, $phone, $branchId);
            $stmtD->execute();
            $stmtD->close();
        }

        UecDb::audit($db, $actor['email'], $actor['role'], "Provisioned @$domain staff account: $email ($role)");
        jsonOut(['ok' => true, 'message' => "Staff account $email created and verified!"], 201);
    }

    /* =====================================================================
       ADVANCED DIRECTORY (Branches, Staff, Suppliers, Agents & Partner Clinics)
       ===================================================================== */
    if ($route === 'directory' && $method === 'GET') {
        $type = trim((string)($_GET['type'] ?? ''));
        if ($type !== '') {
            $st = $db->prepare("SELECT * FROM uec_directory WHERE entry_type = ? ORDER BY sort_order ASC, id ASC");
            $st->bind_param('s', $type);
            $st->execute();
            $rows = $st->get_result()->fetch_all(MYSQLI_ASSOC);
            $st->close();
        } else {
            $rows = $db->query("SELECT * FROM uec_directory ORDER BY sort_order ASC, id ASC")->fetch_all(MYSQLI_ASSOC);
        }
        jsonOut(['ok' => true, 'directory' => $rows]);
    }

    if ($route === 'directory' && $method === 'POST') {
        $actor = requireRoles($cfg, $db, ['md_owner', 'admin', 'sub_admin']);
        $in = bodyJson();
        $entryType = strtolower(trim((string)($in['entry_type'] ?? 'supplier')));
        if (!in_array($entryType, ['staff', 'supplier', 'agent', 'partner_clinic', 'branch'], true)) {
            jsonOut(['ok' => false, 'error' => 'Invalid directory entry type.'], 422);
        }
        $name = trim((string)($in['name'] ?? ''));
        if ($name === '') jsonOut(['ok' => false, 'error' => 'Name is required.'], 422);
        $role = trim((string)($in['title_or_role'] ?? ''));
        $org = trim((string)($in['organization'] ?? ''));
        $email = trim((string)($in['email'] ?? ''));
        $phone = trim((string)($in['phone'] ?? ''));
        $loc = trim((string)($in['location'] ?? ''));
        $spec = trim((string)($in['specialty'] ?? ''));

        $st = $db->prepare("INSERT INTO uec_directory (entry_type,name,title_or_role,organization,email,phone,location,specialty,verified,sort_order) VALUES (?,?,?,?,?,?,?,?,1,25)");
        $st->bind_param('ssssssss', $entryType, $name, $role, $org, $email, $phone, $loc, $spec);
        $st->execute();
        $newId = (int)$db->insert_id;
        $st->close();

        UecDb::audit($db, $actor['email'], $actor['role'], "Added $entryType directory record: $name");
        jsonOut(['ok' => true, 'id' => $newId, 'message' => 'Directory entry saved to database.'], 201);
    }

    /* =====================================================================
       MD OWNER EXCLUSIVE SUITE (STRICTLY md_owner ONLY — 403 FOR EVERYONE ELSE!)
       ===================================================================== */
    if ($route === 'md/overview' && $method === 'GET') {
        $md = requireRoles($cfg, $db, ['md_owner']);
        $units = $db->query("SELECT * FROM uec_md_business_units ORDER BY id ASC")->fetch_all(MYSQLI_ASSOC);
        $invStats = $db->query("SELECT COUNT(*) AS total_skus, SUM(quantity) AS total_units, SUM(quantity * unit_price) AS stock_valuation_ngn, SUM(CASE WHEN quantity = 0 THEN 1 ELSE 0 END) AS backorder_skus FROM uec_inventory WHERE active=1")->fetch_assoc();
        $ordStats = $db->query("SELECT COUNT(*) AS total_orders, COALESCE(SUM(total_ngn),0) AS gross_online_revenue_ngn, SUM(CASE WHEN has_backorder=1 THEN 1 ELSE 0 END) AS backorder_orders FROM uec_orders")->fetch_assoc();
        $userStats = $db->query("SELECT role, COUNT(*) AS cnt FROM uec_users WHERE hidden_root = 0 GROUP BY role")->fetch_all(MYSQLI_ASSOC);
        $wmEmailEsc = $db->real_escape_string(strtolower(trim((string)($cfg['webmaster_email'] ?? ''))));
        $audits = (!empty($md['hidden_root']) || $wmEmailEsc === '')
            ? $db->query("SELECT * FROM uec_audit_logs ORDER BY id DESC LIMIT 30")->fetch_all(MYSQLI_ASSOC)
            : $db->query("SELECT * FROM uec_audit_logs WHERE actor_email <> '$wmEmailEsc' ORDER BY id DESC LIMIT 30")->fetch_all(MYSQLI_ASSOC);

        $monthlyRev = 0.0;
        $monthlyExp = 0.0;
        foreach ($units as &$u) {
            $u['monthly_revenue_ngn'] = (float)$u['monthly_revenue_ngn'];
            $u['monthly_expense_ngn'] = (float)$u['monthly_expense_ngn'];
            $u['annual_target_ngn'] = (float)$u['annual_target_ngn'];
            $u['net_profit_ngn'] = $u['monthly_revenue_ngn'] - $u['monthly_expense_ngn'];
            $monthlyRev += $u['monthly_revenue_ngn'];
            $monthlyExp += $u['monthly_expense_ngn'];
        }
        unset($u);

        jsonOut([
            'ok' => true,
            'owner' => $md['full_name'],
            'summary' => [
                'monthly_revenue_ngn' => $monthlyRev,
                'monthly_expense_ngn' => $monthlyExp,
                'monthly_net_profit_ngn' => $monthlyRev - $monthlyExp,
                'net_margin_pct' => $monthlyRev > 0 ? round((($monthlyRev - $monthlyExp) / $monthlyRev) * 100, 1) : 0,
                'stock_valuation_ngn' => (float)($invStats['stock_valuation_ngn'] ?? 0),
                'total_skus' => (int)($invStats['total_skus'] ?? 0),
                'total_units' => (int)($invStats['total_units'] ?? 0),
                'backorder_ready_skus' => (int)($invStats['backorder_skus'] ?? 0),
                'online_orders_count' => (int)($ordStats['total_orders'] ?? 0),
                'online_revenue_ngn' => (float)($ordStats['gross_online_revenue_ngn'] ?? 0),
                'backorder_orders_count' => (int)($ordStats['backorder_orders'] ?? 0)
            ],
            'business_units' => $units,
            'accounts_by_role' => $userStats,
            'recent_audit_logs' => $audits
        ]);
    }

    if ($route === 'md/business-units' && $method === 'POST') {
        $md = requireRoles($cfg, $db, ['md_owner']);
        $in = bodyJson();
        $id = (int)($in['id'] ?? 0);
        $name = trim((string)($in['unit_name'] ?? ''));
        $btype = trim((string)($in['business_type'] ?? 'Clinical Division'));
        $scope = trim((string)($in['branch_scope'] ?? 'All 4 Branches'));
        $rev = max(0, (float)($in['monthly_revenue_ngn'] ?? 0));
        $exp = max(0, (float)($in['monthly_expense_ngn'] ?? 0));
        $tgt = max(0, (float)($in['annual_target_ngn'] ?? 0));
        $lead = trim((string)($in['lead_officer'] ?? ''));
        $notes = trim((string)($in['owner_notes'] ?? ''));

        if ($name === '') jsonOut(['ok' => false, 'error' => 'Business unit name required.'], 422);

        if ($id > 0) {
            $st = $db->prepare("UPDATE uec_md_business_units SET unit_name=?, business_type=?, branch_scope=?, monthly_revenue_ngn=?, monthly_expense_ngn=?, annual_target_ngn=?, lead_officer=?, owner_notes=? WHERE id=?");
            $st->bind_param('sssdddssi', $name, $btype, $scope, $rev, $exp, $tgt, $lead, $notes, $id);
            $st->execute();
            $st->close();
        } else {
            $st = $db->prepare("INSERT INTO uec_md_business_units (unit_name,business_type,branch_scope,monthly_revenue_ngn,monthly_expense_ngn,annual_target_ngn,lead_officer,owner_notes) VALUES (?,?,?,?,?,?,?,?)");
            $st->bind_param('sssdddss', $name, $btype, $scope, $rev, $exp, $tgt, $lead, $notes);
            $st->execute();
            $id = (int)$db->insert_id;
            $st->close();
        }
        UecDb::audit($db, $md['email'], 'md_owner', "Updated MD business unit: $name (Rev ₦" . number_format($rev) . ")");
        jsonOut(['ok' => true, 'id' => $id, 'message' => 'MD Business Division saved securely.']);
    }

    /* =====================================================================
       VISION AI 3-APP DATABASE SYNC ENDPOINT
       ===================================================================== */
    if ($route === 'vision/sync' && $method === 'GET') {
        $code = strtoupper(trim((string)($_GET['tenant_code'] ?? 'UEC-1987')));
        $st = $db->prepare("SELECT id, tenant_code, record_type, patient_name, payload_json, created_at FROM uec_vision_records WHERE tenant_code = ? ORDER BY id DESC LIMIT 100");
        $st->bind_param('s', $code);
        $st->execute();
        $rows = $st->get_result()->fetch_all(MYSQLI_ASSOC);
        $st->close();
        foreach ($rows as &$r) $r['payload'] = json_decode((string)$r['payload_json'], true);
        jsonOut(['ok' => true, 'records' => $rows]);
    }

    if ($route === 'vision/sync' && $method === 'POST') {
        $in = bodyJson();
        $code = strtoupper(trim((string)($in['tenant_code'] ?? 'UEC-1987')));
        $rtype = trim((string)($in['record_type'] ?? 'scan'));
        $pname = trim((string)($in['patient_name'] ?? ''));
        $payload = json_encode($in['payload'] ?? [], JSON_UNESCAPED_UNICODE);
        $st = $db->prepare("INSERT INTO uec_vision_records (tenant_code, record_type, patient_name, payload_json) VALUES (?,?,?,?)");
        $st->bind_param('ssss', $code, $rtype, $pname, $payload);
        $st->execute();
        $st->close();
        jsonOut(['ok' => true, 'id' => (int)$db->insert_id], 201);
    }

    /* =====================================================================
       LIVE PAYMENT GATEWAY API SETTINGS & SITE PROFILE (MYSQL PARITY)
       ===================================================================== */
    if ($route === 'public/payment-config' && $method === 'GET') {
        $db->query("CREATE TABLE IF NOT EXISTS uec_site_settings (setting_key VARCHAR(96) PRIMARY KEY, setting_value LONGTEXT NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB");
        $gRow = $db->query("SELECT setting_value FROM uec_site_settings WHERE setting_key='payment_gateways_v1' LIMIT 1")->fetch_assoc();
        $pRow = $db->query("SELECT setting_value FROM uec_site_settings WHERE setting_key='site_profile_v1' LIMIT 1")->fetch_assoc();
        $gw = $gRow ? (json_decode((string)$gRow['setting_value'], true) ?: []) : [];
        $sp = $pRow ? (json_decode((string)$pRow['setting_value'], true) ?: []) : [];
        // Strip secrets before public output
        foreach (['paypal' => ['client_secret'], 'paystack' => ['secret_key', 'webhook_secret'], 'flutterwave' => ['secret_key', 'encryption_key', 'secret_hash'], 'stripe' => ['secret_key', 'webhook_secret'], 'square' => ['access_token', 'webhook_signature_key']] as $gk => $secs) {
            if (isset($gw[$gk]) && is_array($gw[$gk])) {
                foreach ($secs as $sk) {
                    $gw[$gk][$sk . '_configured'] = !empty($gw[$gk][$sk]);
                    unset($gw[$gk][$sk]);
                }
            }
        }
        jsonOut(['ok' => true, 'gateways' => $gw, 'site_profile' => $sp]);
    }

    if ($route === 'admin/payment-settings' && ($method === 'GET' || $method === 'POST')) {
        $actor = requireRoles($cfg, $db, ['md_owner', 'admin']);
        $db->query("CREATE TABLE IF NOT EXISTS uec_site_settings (setting_key VARCHAR(96) PRIMARY KEY, setting_value LONGTEXT NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB");
        if ($method === 'POST') {
            $in = bodyJson();
            $gRow = $db->query("SELECT setting_value FROM uec_site_settings WHERE setting_key='payment_gateways_v1' LIMIT 1")->fetch_assoc();
            $prevGw = $gRow ? (json_decode((string)$gRow['setting_value'], true) ?: []) : [];
            $nextGw = is_array($in['gateways'] ?? null) ? $in['gateways'] : $prevGw;
            foreach (['paypal' => ['client_secret'], 'paystack' => ['secret_key', 'webhook_secret'], 'flutterwave' => ['secret_key', 'encryption_key', 'secret_hash'], 'stripe' => ['secret_key', 'webhook_secret'], 'square' => ['access_token', 'webhook_signature_key']] as $gk => $secs) {
                if (isset($nextGw[$gk]) && is_array($nextGw[$gk])) {
                    foreach ($secs as $sk) {
                        $val = trim((string)($nextGw[$gk][$sk] ?? ''));
                        if ($val === '__CLEAR__') { $nextGw[$gk][$sk] = ''; }
                        elseif ($val === '' || str_contains($val, '••••')) { $nextGw[$gk][$sk] = (string)($prevGw[$gk][$sk] ?? ''); }
                    }
                }
            }
            $gwJson = json_encode($nextGw, JSON_UNESCAPED_UNICODE);
            $st = $db->prepare("INSERT INTO uec_site_settings (setting_key, setting_value) VALUES ('payment_gateways_v1', ?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)");
            $st->bind_param('s', $gwJson);
            $st->execute();
            $st->close();
            if (is_array($in['site_profile'] ?? null)) {
                $spJson = json_encode($in['site_profile'], JSON_UNESCAPED_UNICODE);
                $st2 = $db->prepare("INSERT INTO uec_site_settings (setting_key, setting_value) VALUES ('site_profile_v1', ?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)");
                $st2->bind_param('s', $spJson);
                $st2->execute();
                $st2->close();
            }
            UecDb::audit($db, $actor['email'], $actor['role'], 'Updated live Payment Gateway API settings & site profile');
        }
        $gRow = $db->query("SELECT setting_value FROM uec_site_settings WHERE setting_key='payment_gateways_v1' LIMIT 1")->fetch_assoc();
        $pRow = $db->query("SELECT setting_value FROM uec_site_settings WHERE setting_key='site_profile_v1' LIMIT 1")->fetch_assoc();
        $gw = $gRow ? (json_decode((string)$gRow['setting_value'], true) ?: []) : [];
        $sp = $pRow ? (json_decode((string)$pRow['setting_value'], true) ?: []) : [];
        foreach (['paypal' => ['client_secret'], 'paystack' => ['secret_key', 'webhook_secret'], 'flutterwave' => ['secret_key', 'encryption_key', 'secret_hash'], 'stripe' => ['secret_key', 'webhook_secret'], 'square' => ['access_token', 'webhook_signature_key']] as $gk => $secs) {
            if (isset($gw[$gk]) && is_array($gw[$gk])) {
                foreach ($secs as $sk) {
                    $raw = (string)($gw[$gk][$sk] ?? '');
                    $gw[$gk][$sk . '_configured'] = $raw !== '';
                    $gw[$gk][$sk . '_masked'] = $raw !== '' ? (substr($raw, 0, 6) . '••••' . substr($raw, -4)) : '';
                    unset($gw[$gk][$sk]);
                }
            }
        }
        jsonOut(['ok' => true, 'gateways' => $gw, 'site_profile' => $sp, 'updated_at' => gmdate('c')]);
    }

    jsonOut(['ok' => false, 'error' => "Endpoint not found: $method /$route"], 404);
} catch (Throwable $e) {
    jsonOut(['ok' => false, 'error' => 'Server error: ' . $e->getMessage()], 500);
}
