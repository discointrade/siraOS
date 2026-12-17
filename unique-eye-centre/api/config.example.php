<?php
/**
 * Unique Eye Centre Limited — Production Backend Configuration Template
 * Copy to config.local.php on the production host (NEVER commit credentials to GitHub).
 */
return [
    'db_hosts' => ['mysql.freehostia.com', '10.123.0.243', 'localhost'],
    'db_port'  => 3306,
    'db_name'  => 'joeowi_uniqueyeclinic',
    'db_user'  => 'joeowi_uniqueyeclinic',
    'db_pass'  => 'CHANGE_ME_IN_CONFIG_LOCAL',
    'jwt_secret' => 'CHANGE_ME_TO_64_HEX_BYTES',
    'jwt_ttl_seconds' => 43200, // 12 hours
    'company_domain' => 'uniqueeyecentreltd.com',
    'site_url' => 'https://uniqueeyecentreltd.com',
    'smtp_host' => 'mbox.freehostia.com',
    'smtp_port' => 587,
    'smtp_user' => 'noreply@uniqueeyecentreltd.com',
    'smtp_pass' => '',
    'mail_from' => 'noreply@uniqueeyecentreltd.com',
    'mail_from_name' => 'Unique Eye Centre Limited',
    'allowed_origins' => [
        'https://uniqueeyecentreltd.com',
        'https://www.uniqueeyecentreltd.com',
        'http://uniqueeyecentreltd.com',
        'https://discointrade.github.io',
        'https://patient.visionai.uniqueeye.local',
        'https://clinic.visionai.uniqueeye.local',
        'https://partner.visionai.uniqueeye.local',
        'http://localhost:8080',
        'http://127.0.0.1:8080'
    ]
];
