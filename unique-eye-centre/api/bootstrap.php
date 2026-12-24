<?php
/**
 * Unique Eye Centre Limited — MySQL 8.4 Connection, Idempotent Schema Migration & Seeder
 * Zero localStorage dependency — 100% Real Database Driven.
 */
declare(strict_types=1);

require_once __DIR__ . '/xlsx_parser.php';

class UecDb
{
    private static ?mysqli $conn = null;
    private static ?array $cfg = null;

    public static function config(): array
    {
        if (self::$cfg !== null) return self::$cfg;
        $localPath = __DIR__ . '/config.local.php';
        $examplePath = __DIR__ . '/config.example.php';
        self::$cfg = file_exists($localPath) ? require $localPath : require $examplePath;
        return self::$cfg;
    }

    public static function connect(): mysqli
    {
        if (self::$conn instanceof mysqli) return self::$conn;
        $cfg = self::config();
        $hosts = $cfg['db_hosts'] ?? ['mysql.freehostia.com', '10.123.0.243', 'localhost'];
        $lastErr = 'Unknown connection failure';

        mysqli_report(MYSQLI_REPORT_OFF);
        foreach ($hosts as $host) {
            $m = @new mysqli(
                (string)$host,
                (string)$cfg['db_user'],
                (string)$cfg['db_pass'],
                (string)$cfg['db_name'],
                (int)($cfg['db_port'] ?? 3306)
            );
            if ($m && !$m->connect_errno) {
                if (!@$m->set_charset('utf8mb4')) {
                    @$m->set_charset('utf8');
                }
                self::$conn = $m;
                self::ensureSchema($m);
                return $m;
            }
            $lastErr = $m ? (string)$m->connect_error : 'mysqli init failed';
        }
        throw new RuntimeException('Database unavailable: ' . $lastErr);
    }

    public static function ensureSchema(mysqli $db): void
    {
        $db->query("CREATE TABLE IF NOT EXISTS uec_migrations (
            id VARCHAR(64) PRIMARY KEY,
            applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB");

        $chk = $db->query("SELECT id FROM uec_migrations WHERE id = 'v2_core_schema_74_excel'");
        if ($chk && $chk->num_rows > 0) {
            self::applyV3WebmasterAndFramesMigration($db);
            $chkV4 = $db->query("SELECT id FROM uec_migrations WHERE id = 'v4_domain_uniqueeyecentres'");
            if (!$chkV4 || $chkV4->num_rows === 0) {
                @$db->query("UPDATE uec_directory SET email = REPLACE(REPLACE(email, '@uniqueeyecentreltd.com', '@uniqueeyecentres.com'), '@uniqueeyeclinicltd.com', '@uniqueeyecentres.com') WHERE email LIKE '%@uniqueeyecentreltd.com' OR email LIKE '%@uniqueeyeclinicltd.com'");
                @$db->query("UPDATE IGNORE uec_users SET email = REPLACE(REPLACE(email, '@uniqueeyecentreltd.com', '@uniqueeyecentres.com'), '@uniqueeyeclinicltd.com', '@uniqueeyecentres.com') WHERE email LIKE '%@uniqueeyecentreltd.com' OR email LIKE '%@uniqueeyeclinicltd.com'");
                @$db->query("INSERT IGNORE INTO uec_migrations (id) VALUES ('v4_domain_uniqueeyecentres')");
            }
            return;
        }

        $ddls = [
            "CREATE TABLE IF NOT EXISTS uec_users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                email VARCHAR(190) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                full_name VARCHAR(160) NOT NULL,
                phone VARCHAR(60) DEFAULT '',
                organization VARCHAR(180) DEFAULT '',
                role ENUM('customer','partner_clinic','agent','staff','sub_admin','admin','md_owner') NOT NULL DEFAULT 'customer',
                branch_id VARCHAR(40) DEFAULT NULL,
                license_no VARCHAR(80) DEFAULT '',
                invite_code VARCHAR(32) DEFAULT NULL,
                email_verified TINYINT(1) NOT NULL DEFAULT 0,
                verify_code VARCHAR(12) DEFAULT NULL,
                verify_token VARCHAR(80) DEFAULT NULL,
                verify_expires_at DATETIME DEFAULT NULL,
                status ENUM('active','pending_verification','suspended') NOT NULL DEFAULT 'pending_verification',
                hidden_root TINYINT(1) NOT NULL DEFAULT 0,
                permissions_json TEXT DEFAULT NULL,
                last_login_at DATETIME DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_role (role),
                INDEX idx_invite (invite_code)
            ) ENGINE=InnoDB",

            "CREATE TABLE IF NOT EXISTS uec_branches (
                id VARCHAR(40) PRIMARY KEY,
                name VARCHAR(160) NOT NULL,
                state VARCHAR(80) NOT NULL,
                tag VARCHAR(80) DEFAULT '',
                is_hq TINYINT(1) NOT NULL DEFAULT 0,
                address TEXT NOT NULL,
                phone VARCHAR(160) NOT NULL,
                direct_phones_json TEXT DEFAULT NULL,
                hours VARCHAR(160) NOT NULL,
                services_json TEXT DEFAULT NULL,
                sort_order INT NOT NULL DEFAULT 1,
                active TINYINT(1) NOT NULL DEFAULT 1
            ) ENGINE=InnoDB",

            "CREATE TABLE IF NOT EXISTS uec_inventory (
                id INT AUTO_INCREMENT PRIMARY KEY,
                sn INT NOT NULL DEFAULT 0,
                sku VARCHAR(64) NOT NULL UNIQUE,
                description VARCHAR(255) NOT NULL,
                quantity INT NOT NULL DEFAULT 0,
                unit_price DECIMAL(15,2) NOT NULL DEFAULT 0.00,
                line_total DECIMAL(18,2) NOT NULL DEFAULT 0.00,
                category VARCHAR(64) NOT NULL DEFAULT 'diagnostics',
                brand VARCHAR(100) NOT NULL DEFAULT 'Unique Eye Supply',
                image_url VARCHAR(512) NOT NULL DEFAULT '',
                short_desc TEXT DEFAULT NULL,
                allow_backorder TINYINT(1) NOT NULL DEFAULT 1,
                backorder_lead_time VARCHAR(80) NOT NULL DEFAULT '2–3 Weeks',
                low_stock_at INT NOT NULL DEFAULT 2,
                featured TINYINT(1) NOT NULL DEFAULT 0,
                active TINYINT(1) NOT NULL DEFAULT 1,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_sn (sn),
                INDEX idx_cat (category),
                INDEX idx_brand (brand)
            ) ENGINE=InnoDB",

            "CREATE TABLE IF NOT EXISTS uec_orders (
                id INT AUTO_INCREMENT PRIMARY KEY,
                order_ref VARCHAR(48) NOT NULL UNIQUE,
                user_id INT DEFAULT NULL,
                customer_name VARCHAR(160) NOT NULL,
                organization VARCHAR(180) DEFAULT '',
                email VARCHAR(190) NOT NULL,
                phone VARCHAR(60) NOT NULL,
                address TEXT NOT NULL,
                delivery_state VARCHAR(120) NOT NULL,
                gateway VARCHAR(80) NOT NULL,
                currency VARCHAR(10) NOT NULL DEFAULT 'NGN',
                subtotal_ngn DECIMAL(15,2) NOT NULL DEFAULT 0.00,
                shipping_ngn DECIMAL(15,2) NOT NULL DEFAULT 0.00,
                vat_ngn DECIMAL(15,2) NOT NULL DEFAULT 0.00,
                total_ngn DECIMAL(15,2) NOT NULL DEFAULT 0.00,
                has_backorder TINYINT(1) NOT NULL DEFAULT 0,
                backorder_summary VARCHAR(255) DEFAULT '',
                status VARCHAR(80) NOT NULL DEFAULT 'Confirmed',
                notes TEXT DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_user (user_id),
                INDEX idx_email (email)
            ) ENGINE=InnoDB",

            "CREATE TABLE IF NOT EXISTS uec_order_items (
                id INT AUTO_INCREMENT PRIMARY KEY,
                order_id INT NOT NULL,
                inventory_id INT DEFAULT NULL,
                sku VARCHAR(64) NOT NULL,
                description VARCHAR(255) NOT NULL,
                qty_ordered INT NOT NULL DEFAULT 1,
                qty_in_stock INT NOT NULL DEFAULT 0,
                qty_backorder INT NOT NULL DEFAULT 0,
                backorder_lead_time VARCHAR(80) DEFAULT '',
                unit_price DECIMAL(15,2) NOT NULL DEFAULT 0.00,
                line_total DECIMAL(15,2) NOT NULL DEFAULT 0.00,
                INDEX idx_order (order_id)
            ) ENGINE=InnoDB",

            "CREATE TABLE IF NOT EXISTS uec_appointments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                booking_ref VARCHAR(48) NOT NULL UNIQUE,
                user_id INT DEFAULT NULL,
                full_name VARCHAR(160) NOT NULL,
                organization VARCHAR(180) DEFAULT '',
                email VARCHAR(190) DEFAULT '',
                phone VARCHAR(60) NOT NULL,
                service_name VARCHAR(180) NOT NULL,
                branch_name VARCHAR(160) NOT NULL,
                visit_date VARCHAR(32) NOT NULL,
                visit_time VARCHAR(32) NOT NULL,
                visit_mode VARCHAR(80) DEFAULT 'In-Clinic',
                hmo_provider VARCHAR(120) DEFAULT '',
                notes TEXT DEFAULT NULL,
                status VARCHAR(64) NOT NULL DEFAULT 'Confirmed',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB",

            "CREATE TABLE IF NOT EXISTS uec_directory (
                id INT AUTO_INCREMENT PRIMARY KEY,
                entry_type ENUM('staff','supplier','agent','partner_clinic','branch','hmo') NOT NULL,
                name VARCHAR(180) NOT NULL,
                title_or_role VARCHAR(160) DEFAULT '',
                organization VARCHAR(180) DEFAULT '',
                email VARCHAR(190) DEFAULT '',
                phone VARCHAR(120) DEFAULT '',
                location VARCHAR(180) DEFAULT '',
                specialty VARCHAR(255) DEFAULT '',
                avatar_url VARCHAR(255) DEFAULT '',
                verified TINYINT(1) NOT NULL DEFAULT 1,
                sort_order INT NOT NULL DEFAULT 10,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_type (entry_type)
            ) ENGINE=InnoDB",

            "CREATE TABLE IF NOT EXISTS uec_md_business_units (
                id INT AUTO_INCREMENT PRIMARY KEY,
                unit_name VARCHAR(160) NOT NULL,
                business_type VARCHAR(80) NOT NULL,
                branch_scope VARCHAR(120) DEFAULT 'All 4 Branches',
                monthly_revenue_ngn DECIMAL(18,2) NOT NULL DEFAULT 0.00,
                monthly_expense_ngn DECIMAL(18,2) NOT NULL DEFAULT 0.00,
                annual_target_ngn DECIMAL(18,2) NOT NULL DEFAULT 0.00,
                lead_officer VARCHAR(120) DEFAULT '',
                owner_notes TEXT DEFAULT NULL,
                status VARCHAR(40) NOT NULL DEFAULT 'Active',
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB",

            "CREATE TABLE IF NOT EXISTS uec_site_settings (
                setting_key VARCHAR(80) PRIMARY KEY,
                setting_value LONGTEXT NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB",

            "CREATE TABLE IF NOT EXISTS uec_audit_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                actor_email VARCHAR(190) DEFAULT 'system',
                actor_role VARCHAR(40) DEFAULT 'system',
                action_text VARCHAR(255) NOT NULL,
                ip_address VARCHAR(64) DEFAULT '',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB",

            "CREATE TABLE IF NOT EXISTS uec_vision_records (
                id INT AUTO_INCREMENT PRIMARY KEY,
                tenant_code VARCHAR(32) NOT NULL DEFAULT 'UEC-1987',
                record_type VARCHAR(40) NOT NULL,
                patient_name VARCHAR(160) DEFAULT '',
                payload_json LONGTEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_tenant_type (tenant_code, record_type)
            ) ENGINE=InnoDB"
        ];

        foreach ($ddls as $sql) {
            $db->query($sql);
        }

        self::seedInitialData($db);
        $db->query("INSERT IGNORE INTO uec_migrations (id) VALUES ('v2_core_schema_74_excel')");
        self::applyV3WebmasterAndFramesMigration($db);
    }

    private static function applyV3WebmasterAndFramesMigration(mysqli $db): void
    {
        $chk = $db->query("SELECT id FROM uec_migrations WHERE id = 'v3_hidden_webmaster_and_frames'");
        if ($chk && $chk->num_rows > 0) {
            return;
        }

        // 1. Ensure hidden_root column exists on uec_users
        $col = $db->query("SHOW COLUMNS FROM uec_users LIKE 'hidden_root'");
        if (!$col || $col->num_rows === 0) {
            $db->query("ALTER TABLE uec_users ADD COLUMN hidden_root TINYINT(1) NOT NULL DEFAULT 0 AFTER status");
        }

        // 2. Provision Hidden Webmaster Technical Root (strictly from server-only config.local.php; invisible in accounts list!)
        $cfg = self::config();
        $seedPassMap = is_array($cfg['seed_passwords'] ?? null) ? $cfg['seed_passwords'] : [];
        $wmEmail = strtolower(trim((string)($cfg['webmaster_email'] ?? '')));
        $wmRawPass = (string)($seedPassMap['webmaster'] ?? '');
        if ($wmEmail !== '' && $wmRawPass !== '') {
            $wmHash = password_hash($wmRawPass, PASSWORD_BCRYPT, ['cost' => 11]);
            $wmName = 'Webmaster Technical Root';
            $wmPhone = '0803 346 6876';
            $wmOrg = 'Sir A Studios · Technical Operations';
            $wmRole = 'md_owner';
            $wmBranch = 'vi-hq';
            $wmLic = 'WEBMASTER-ROOT';
            $wmInv = 'UEC-1987';
            $wmPerms = '{"webmaster_root":true,"owner":true,"revenue":true,"inventory":true,"orders":true,"staff":true,"cms":true,"directory":true}';
            $stWm = $db->prepare("INSERT INTO uec_users (email,password_hash,full_name,phone,organization,role,branch_id,license_no,invite_code,email_verified,status,hidden_root,permissions_json) VALUES (?,?,?,?,?,?,?,?,?,1,'active',1,?) ON DUPLICATE KEY UPDATE hidden_root=1, role='md_owner', email_verified=1, status='active', permissions_json=VALUES(permissions_json)");
            if ($stWm) {
                $stWm->bind_param('ssssssssss', $wmEmail, $wmHash, $wmName, $wmPhone, $wmOrg, $wmRole, $wmBranch, $wmLic, $wmInv, $wmPerms);
                $stWm->execute();
                $stWm->close();
            }
        }

        // 3. Ensure all 8 optical frame rows point to real studio JPEG photographs
        $seed = require __DIR__ . '/seed_inventory.php';
        $stUp = $db->prepare("UPDATE uec_inventory SET image_url = ? WHERE sku = ? AND (image_url LIKE 'api/product-image.php%' OR image_url LIKE 'media/inventory/%')");
        if ($stUp && !empty($seed['optical_frames'])) {
            foreach ($seed['optical_frames'] as $fr) {
                if (!empty($fr[7])) {
                    $stUp->bind_param('ss', $fr[7], $fr[0]);
                    $stUp->execute();
                }
            }
            $stUp->close();
        }

        $db->query("INSERT IGNORE INTO uec_migrations (id) VALUES ('v3_hidden_webmaster_and_frames')");
    }

    private static function seedInitialData(mysqli $db): void
    {
        // 1. Seed STRICTLY THE 4 OFFICIAL BRANCHES (Palm Groove & Abuja REMOVED!)
        $db->query("DELETE FROM uec_branches WHERE id IN ('palmgroove', 'garki-abuja')");
        $branches = [
            [
                'vi-hq', 'Victoria Island Flagship HQ', 'Lagos State', '★ Flagship Headquarters', 1,
                'Suite 101, Edo House (Edo State Liaison Office), Plot 1225, Ahmadu Bello Way / Bishop Oluwole St., Victoria Island, Lagos 106104',
                '0805 619 9083 (Front Desk / Retail) · 0803 346 6876 (MD)',
                json_encode([
                    ['label' => 'Front Desk / Retail', 'phone' => '0805 619 9083'],
                    ['label' => 'Marketing', 'phone' => '0805 619 9086'],
                    ['label' => 'Marketing', 'phone' => '0805 619 9078'],
                    ['label' => 'MD — Unique Eye Centre Ltd.', 'phone' => '0803 346 6876']
                ]),
                'Mon–Fri: 8:30 AM – 5:30 PM · Sat: 9:30 AM – 3:30 PM',
                json_encode(['Keeler & Global OEM Equipment Showroom', 'Comprehensive Optometry & Glaucoma Checkups', 'Designer Optical Frames Boutique', 'Biomedical Calibration & Hospital LPO Desk']),
                1
            ],
            [
                'fola-agoro', 'Fola Agoro Branch', 'Lagos State', 'Lagos Mainland Hub', 0,
                '1 Fola Agoro St, Shomolu, Lagos',
                '0805 619 9070',
                json_encode([['label' => 'Fola Agoro Branch', 'phone' => '0805 619 9070']]),
                'Mon–Fri: 8:30 AM – 5:30 PM · Sat: 9:30 AM – 3:30 PM',
                json_encode(['Clinical Optometry & Eye Examinations', 'Prescription Frames & Anti-Glare Lenses', '49 Accredited HMOs Accepted', 'Mainland Order Pickup & Consultations']),
                2
            ],
            [
                'shomolu', 'Shomolu Branch', 'Lagos State', 'Lagos Mainland Hub', 0,
                '33 Shipeolu St, Palm Grove, Lagos 102216, Lagos, Nigeria',
                '0805 619 9072',
                json_encode([['label' => 'Shomolu Branch', 'phone' => '0805 619 9072']]),
                'Mon–Fri: 8:30 AM – 5:30 PM · Sat: 9:30 AM – 3:30 PM',
                json_encode(['Routine Eye Screening & Refraction', 'Designer Frames & Blue-Light Lenses', '49 Accredited HMOs Accepted', 'Ophthalmic Consumables & Contact Solutions']),
                3
            ],
            [
                'ajah-lagos', 'Ajah Branch', 'Lagos State', 'Lekki / Ajah Corridor', 0,
                'Addo Rd, Eti-Osa, Lekki 106104, Lagos',
                '0805 619 9077',
                json_encode([['label' => 'Ajah Branch', 'phone' => '0805 619 9077']]),
                'Mon–Fri: 8:30 AM – 5:30 PM · Sat: 9:30 AM – 3:30 PM',
                json_encode(['Family & Pediatric Eye Checkups', 'Designer Frames & Prescription Fitting', '49 Accredited HMOs Accepted', 'Lekki-Ajah Express Dispatch Hub']),
                4
            ]
        ];
        $stmtB = $db->prepare("INSERT INTO uec_branches (id,name,state,tag,is_hq,address,phone,direct_phones_json,hours,services_json,sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE name=VALUES(name),address=VALUES(address),phone=VALUES(phone),direct_phones_json=VALUES(direct_phones_json),services_json=VALUES(services_json)");
        if ($stmtB) {
            foreach ($branches as $b) {
                $stmtB->bind_param('ssssisssssi', $b[0], $b[1], $b[2], $b[3], $b[4], $b[5], $b[6], $b[7], $b[8], $b[9], $b[10]);
                $stmtB->execute();
            }
            $stmtB->close();
        }

        // 2. Seed Exact 74-Row Excel Inventory + Luxury Optical Frames Rack (if inventory empty)
        $cntInv = $db->query("SELECT COUNT(*) AS c FROM uec_inventory")->fetch_assoc()['c'] ?? 0;
        if ((int)$cntInv === 0) {
            $seed = require __DIR__ . '/seed_inventory.php';
            $stmtI = $db->prepare("INSERT INTO uec_inventory (sn,sku,description,quantity,unit_price,line_total,category,brand,image_url,short_desc,allow_backorder,backorder_lead_time,featured,active) VALUES (?,?,?,?,?,?,?,?,?,?,1,?,?,1)");
            if ($stmtI) {
                $featuredSns = [1, 3, 27, 29, 33, 34, 37, 54, 55, 70, 71, 72];
                foreach ($seed['excel_inventory'] as $row) {
                    [$sn, $desc, $qty, $price, $lead] = $row;
                    [$cat, $brand] = UecExcelParser::inferCategoryAndBrand($desc);
                    $slug = preg_replace('/[^A-Z0-9]+/', '', strtoupper($desc));
                    $sku = 'UEC-' . str_pad((string)$sn, 3, '0', STR_PAD_LEFT) . '-' . substr($slug ?: 'ITEM', 0, 6);
                    $lineTotal = (float)$qty * (float)$price;
                    $imgUrl = 'media/inventory/sn-' . str_pad((string)$sn, 3, '0', STR_PAD_LEFT) . '.jpg';
                    $shortDesc = "Official Unique Eye Centre Limited stock item ($brand) · S/N #$sn. Backorder supported for quantities beyond current warehouse stock (Est. $lead).";
                    $feat = in_array($sn, $featuredSns, true) ? 1 : 0;
                    $stmtI->bind_param('issiddsssssi', $sn, $sku, $desc, $qty, $price, $lineTotal, $cat, $brand, $imgUrl, $shortDesc, $lead, $feat);
                    $stmtI->execute();
                }

                // Append Luxury Optical Frames Rack items (S/N 75..82) with real studio photography
                $nextSn = 75;
                foreach ($seed['optical_frames'] as $fr) {
                    $sku = $fr[0];
                    $desc = $fr[1];
                    $qty = $fr[2];
                    $price = $fr[3];
                    $brand = $fr[4];
                    $lead = $fr[5];
                    $shortDesc = $fr[6];
                    $imgUrl = $fr[7] ?? ('api/product-image.php?name=' . rawurlencode($desc) . '&brand=' . rawurlencode($brand) . '&cat=optical_frames&sku=' . rawurlencode($sku));
                    $cat = 'optical_frames';
                    $lineTotal = (float)$qty * (float)$price;
                    $feat = 1;
                    $stmtI->bind_param('issiddsssssi', $nextSn, $sku, $desc, $qty, $price, $lineTotal, $cat, $brand, $imgUrl, $shortDesc, $lead, $feat);
                    $stmtI->execute();
                    $nextSn++;
                }
                $stmtI->close();
            }
        } else {
            // Upgrade any previously seeded SVG optical frame images to real studio photography
            $seed = require __DIR__ . '/seed_inventory.php';
            $stmtUp = $db->prepare("UPDATE uec_inventory SET image_url = ? WHERE sku = ? AND (image_url LIKE 'api/product-image.php%' OR image_url LIKE 'media/inventory/%')");
            if ($stmtUp) {
                foreach ($seed['optical_frames'] as $fr) {
                    if (!empty($fr[7])) {
                        $stmtUp->bind_param('ss', $fr[7], $fr[0]);
                        $stmtUp->execute();
                    }
                }
                $stmtUp->close();
            }
        }

        // 3. Seed Official @uniqueeyecentres.com Accounts (Passwords injected strictly via server-only config.local.php)
        $cntUsers = $db->query("SELECT COUNT(*) AS c FROM uec_users")->fetch_assoc()['c'] ?? 0;
        if ((int)$cntUsers === 0) {
            $cfg = self::config();
            $seedPassMap = is_array($cfg['seed_passwords'] ?? null) ? $cfg['seed_passwords'] : [];
            $accounts = [
                // [email, pass_key, full_name, phone, org, role, branch_id, license_no, invite_code, perms]
                ['md@uniqueeyecentres.com', 'md', 'Dr. Joe Owie, OD, FNOA (Managing Director)', '0803 346 6876', 'Unique Eye Centre Limited', 'md_owner', 'vi-hq', 'ODORBN-FNOA-1987', 'UEC-1987', '{"owner":true,"revenue":true,"inventory":true,"orders":true,"staff":true,"cms":true,"directory":true}'],
                ['admin@uniqueeyecentres.com', 'admin', 'Root System Administrator (Unique Eye HQ)', '0805 619 9083', 'Unique Eye Centre Limited', 'admin', 'vi-hq', 'UEC-ADMIN-01', 'UEC-1987', '{"owner":false,"inventory":true,"orders":true,"staff":true,"cms":true,"directory":true}'],
                ['frontdesk@uniqueeyecentres.com', 'frontdesk', 'Front Desk & Retail Lead', '0805 619 9083', 'Unique Eye Centre Limited', 'sub_admin', 'vi-hq', 'UEC-DESK-VI', 'UEC-1987', '{"inventory":true,"orders":true,"appointments":true}'],
                ['marketing@uniqueeyecentres.com', 'marketing', 'Marketing & Institutional Sales', '0805 619 9086 / 0805 619 9078', 'Unique Eye Centre Limited', 'sub_admin', 'vi-hq', 'UEC-MKT-01', 'UEC-1987', '{"orders":true,"directory":true,"inventory":false}'],
                ['folaagoro@uniqueeyecentres.com', 'folaagoro', 'Fola Agoro Branch Manager', '0805 619 9070', 'Unique Eye Centre Limited', 'staff', 'fola-agoro', 'UEC-BR-FA', 'UEC-1987', '{"appointments":true,"orders":true}'],
                ['shomolu@uniqueeyecentres.com', 'shomolu', 'Shomolu Branch Manager', '0805 619 9072', 'Unique Eye Centre Limited', 'staff', 'shomolu', 'UEC-BR-SH', 'UEC-1987', '{"appointments":true,"orders":true}'],
                ['ajah@uniqueeyecentres.com', 'ajah', 'Ajah Branch Manager', '0805 619 9077', 'Unique Eye Centre Limited', 'staff', 'ajah-lagos', 'UEC-BR-AJ', 'UEC-1987', '{"appointments":true,"orders":true}']
            ];
            $stmtU = $db->prepare("INSERT IGNORE INTO uec_users (email,password_hash,full_name,phone,organization,role,branch_id,license_no,invite_code,email_verified,status,permissions_json) VALUES (?,?,?,?,?,?,?,?,?,1,'active',?)");
            if ($stmtU) {
                foreach ($accounts as $a) {
                    $rawPass = (string)($seedPassMap[$a[1]] ?? bin2hex(random_bytes(12)));
                    $hash = password_hash($rawPass, PASSWORD_BCRYPT, ['cost' => 11]);
                    $stmtU->bind_param('ssssssssss', $a[0], $hash, $a[2], $a[3], $a[4], $a[5], $a[6], $a[7], $a[8], $a[9]);
                    $stmtU->execute();
                }
                $stmtU->close();
            }
        }

        // 4. Seed Advanced Directory (Staff, Global OEM Suppliers, Authorized Agents & Subscribed Partner Clinics)
        $cntDir = $db->query("SELECT COUNT(*) AS c FROM uec_directory")->fetch_assoc()['c'] ?? 0;
        if ((int)$cntDir === 0) {
            $dirRows = [
                // Executive & Official Staff (@uniqueeyecentres.com)
                ['staff', 'Dr. Joe Owie, OD, FNOA', 'Managing Director & Chief Executive Officer', 'Unique Eye Centre Limited', 'md@uniqueeyecentres.com', '0803 346 6876', 'Victoria Island Flagship HQ, Lagos', 'Past President & Fellow of the Nigerian Optometric Association (NOA) · UNIBEN Alumnus · ICCOBA Lagos President & National VP', 'media/dr-joe-owie.jpg', 1],
                ['staff', 'Front Desk & Optical Retail Team', 'Client Concierge & Optical Dispensing', 'Unique Eye Centre Limited', 'frontdesk@uniqueeyecentres.com', '0805 619 9083', 'Suite 101, Edo House, Victoria Island', 'Patient Check-In, Frame Fitting, Retail POS & Direct Order Support', 'media/team-unique-eye.jpg', 2],
                ['staff', 'Marketing & Institutional Procurement Desk', 'Hospital Tenders, OEM Supply & Corporate CSR', 'Unique Eye Centre Limited', 'marketing@uniqueeyecentres.com', '0805 619 9086 / 0805 619 9078', 'Victoria Island HQ · Nationwide Supply', 'Keeler & Global OEM Hospital LPOs, Clinic Setup & Partner Clinic SaaS', 'media/team-unique-eye.jpg', 3],
                ['staff', 'Fola Agoro Branch Clinical Team', 'Branch Optometry & Optical Care', 'Unique Eye Centre Limited', 'folaagoro@uniqueeyecentres.com', '0805 619 9070', '1 Fola Agoro St, Shomolu, Lagos', 'Comprehensive Eye Exams, Prescription Dispensing & Mainland Pickup', '', 4],
                ['staff', 'Shomolu Branch Clinical Team', 'Branch Optometry & Optical Dispensing', 'Unique Eye Centre Limited', 'shomolu@uniqueeyecentres.com', '0805 619 9072', '33 Shipeolu St, Palm Grove, Lagos 102216, Lagos, Nigeria', 'Refraction, Designer Frames, Blue-Shield Lenses & Consumables', '', 5],
                ['staff', 'Ajah Branch Clinical Team', 'Lekki-Ajah Optometry & Family Care', 'Unique Eye Centre Limited', 'ajah@uniqueeyecentres.com', '0805 619 9077', 'Addo Rd, Eti-Osa, Lekki 106104, Lagos', 'Family & Pediatric Optometry, Contact Lenses & Express Dispatch', '', 6],

                // Global OEM Suppliers
                ['supplier', 'Keeler Ltd. (United Kingdom)', 'Major Authorized OEM Partner', 'Halma Medical Sector · Windsor UK', 'marketing@uniqueeyecentres.com', '0805 619 9086', 'Windsor, United Kingdom → Nigeria Exclusive Supply', 'PSL Portable Slit Lamps, Desktop & IntelliPuff Tonometers, Ophthalmoscopes, Retinoscopes, Cryo & BIO', '', 10],
                ['supplier', 'iCare Finland Oy', 'Authorized Tonometry Partner', 'Revenio Group · Finland', 'marketing@uniqueeyecentres.com', '0805 619 9086', 'Vantaa, Finland → Lagos HQ', 'iCare IC100, IC200 Rebound Tonometers & Disposable Sterile Probes', '', 11],
                ['supplier', 'Heine Optotechnik (Germany)', 'Authorized Diagnostic Partner', 'Heine · Gilching Germany', 'marketing@uniqueeyecentres.com', '0805 619 9078', 'Germany → Nigeria Supply', 'Beta 200 LED Diagnostic Sets, Indirects & Loupes', '', 12],
                ['supplier', 'Volk Optical Inc. (USA)', 'Authorized Retinal Optics Partner', 'Volk Optical · Ohio USA', 'marketing@uniqueeyecentres.com', '0805 619 9078', 'Mentor, Ohio USA', '78D, 90D, 20D Double Aspheric & Gonio Retinal Diagnostic Lenses', '', 13],
                ['supplier', 'Canon Medical / SK Med / Labomed / Zeiss', 'Imaging & Surgical OEM Network', 'Global Ophthalmic Engineering', 'marketing@uniqueeyecentres.com', '0805 619 9086', 'Japan / USA / Germany / India', 'Auto Fundus Cameras, OCT, Labomed Operating Microscopes, Autorefractors & A/B Scans', '', 14],
                ['supplier', 'G-Medics / Sonomed / Welch Allyn / Grafton / Sun Kingdom', 'Clinical & Biometry Supply Network', 'Global Medical Partners', 'marketing@uniqueeyecentres.com', '0805 619 9078', 'International OEM Network', 'G-Medics Tono-I NCT, Sonomed Biometry, Welch Allyn Diagnostics & Optical Lab Machinery', '', 15],

                // Authorized Regional Agents & Institutional Representatives
                ['agent', 'Lagos Hospital & Teaching Clinic Institutional Desk', 'Authorized Institutional Procurement Agent', 'Unique Eye Centre Institutional Division', 'marketing@uniqueeyecentres.com', '0805 619 9086', 'Lagos State (LUTH, LASUTH & Private Eye Hospitals)', 'Turnkey Exam Lane Setup, Hospital LPO Fulfilment & Biomedical AMC', '', 20],
                ['agent', 'Nationwide 36-State Freight & Sub-Agent Network', 'Authorized Regional Distribution Agents', 'Unique Eye Centre Logistics Desk', 'marketing@uniqueeyecentres.com', '0805 619 9078', 'South-West, South-South, South-East & Northern Corridors', 'Insured Air/Road Delivery of Ophthalmic Equipment & Backorder Fulfillment', '', 21],

                // Subscribed 3rd-Party Partner Clinics (Vision AI Network)
                ['partner_clinic', 'Partner Opticians & Eye Hospitals Network', 'Vision AI Partner Clinic Pro Subscribers', 'Unique Eye Vision AI SaaS Ecosystem', 'marketing@uniqueeyecentres.com', '0805 619 9086', 'Nationwide & International Subscribed Clinics', 'Apply via Account Login / Register to onboard your clinic onto Partner Clinic Pro & Wholesale Supply', '', 30]
            ];
            $stmtD = $db->prepare("INSERT INTO uec_directory (entry_type,name,title_or_role,organization,email,phone,location,specialty,avatar_url,verified,sort_order) VALUES (?,?,?,?,?,?,?,?,?,1,?)");
            if ($stmtD) {
                foreach ($dirRows as $dr) {
                    $stmtD->bind_param('sssssssssi', $dr[0], $dr[1], $dr[2], $dr[3], $dr[4], $dr[5], $dr[6], $dr[7], $dr[8], $dr[9]);
                    $stmtD->execute();
                }
                $stmtD->close();
            }
        }

        // Idempotent live MySQL migration: update any legacy @uniqueeyecentreltd.com / @uniqueeyeclinicltd.com emails to @uniqueeyecentres.com
        @$db->query("UPDATE uec_directory SET email = REPLACE(REPLACE(email, '@uniqueeyecentreltd.com', '@uniqueeyecentres.com'), '@uniqueeyeclinicltd.com', '@uniqueeyecentres.com') WHERE email LIKE '%@uniqueeyecentreltd.com' OR email LIKE '%@uniqueeyeclinicltd.com'");
        @$db->query("UPDATE IGNORE uec_users SET email = REPLACE(REPLACE(email, '@uniqueeyecentreltd.com', '@uniqueeyecentres.com'), '@uniqueeyeclinicltd.com', '@uniqueeyecentres.com') WHERE email LIKE '%@uniqueeyecentreltd.com' OR email LIKE '%@uniqueeyeclinicltd.com'");

        // 5. Seed MD Owner Multi-Business Units (Strictly accessible ONLY by md_owner role!)
        $cntMd = $db->query("SELECT COUNT(*) AS c FROM uec_md_business_units")->fetch_assoc()['c'] ?? 0;
        if ((int)$cntMd === 0) {
            $units = [
                ['Ophthalmic Equipment & Keeler OEM Distribution', 'Equipment Sales & Tenders', 'Victoria Island HQ + Nationwide', 38500000, 21400000, 480000000, 'Marketing & Institutional Desk', 'Primary revenue pillar — Keeler UK, iCare, Labomed OPM, SK Med Fundus & G-Medics NCT.'],
                ['Clinical Optometry, Diagnostics & Glaucoma Care', 'Clinical Practice', 'VI HQ · Fola Agoro · Shomolu · Ajah', 14200000, 5800000, 180000000, 'Dr. Joe Owie, OD, FNOA', 'Comprehensive eye exams, OCT/Fundus screening, tonometry & pediatric vision care across all 4 Lagos branches.'],
                ['Luxury Optical Frames, Prescription Lenses & Contact Lenses', 'Optical Retail', 'All 4 Lagos Branches + Online Rack', 11800000, 4900000, 150000000, 'Front Desk & Optical Retail Lead', 'High-margin titanium & Italian acetate frames, Blue-Shield 1.67 lenses, FreshKon & Hydra solutions.'],
                ['Biomedical Engineering, Repairs & Annual Maintenance (AMC)', 'Technical Services', 'VI HQ Workshop + Hospital Field Ops', 4600000, 1700000, 60000000, 'Lead Biomedical Engineer', 'Slit lamp alignment, tonometer calibration & turnkey hospital clinic installation contracts.'],
                ['Unique Eye Vision AI — Partner Clinic SaaS & Digital Health', 'Technology & SaaS Licensing', 'Nigeria & International Clinics', 3250000, 850000, 50000000, 'MD & Technical Director', 'Recurring monthly/annual subscriptions from 3rd-party opticians and hospitals using Partner Clinic Pro.']
            ];
            $stmtM = $db->prepare("INSERT INTO uec_md_business_units (unit_name,business_type,branch_scope,monthly_revenue_ngn,monthly_expense_ngn,annual_target_ngn,lead_officer,owner_notes) VALUES (?,?,?,?,?,?,?,?)");
            if ($stmtM) {
                foreach ($units as $u) {
                    $stmtM->bind_param('sssdddss', $u[0], $u[1], $u[2], $u[3], $u[4], $u[5], $u[6], $u[7]);
                    $stmtM->execute();
                }
                $stmtM->close();
            }
        }
    }

    public static function audit(mysqli $db, string $email, string $role, string $action): void
    {
        $ip = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? '';
        $ip = trim(explode(',', (string)$ip)[0]);
        $stmt = $db->prepare("INSERT INTO uec_audit_logs (actor_email, actor_role, action_text, ip_address) VALUES (?,?,?,?)");
        if ($stmt) {
            $stmt->bind_param('ssss', $email, $role, $action, $ip);
            $stmt->execute();
            $stmt->close();
        }
    }
}
