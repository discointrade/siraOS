<?php
/**
 * Unique Eye Centre Limited — Dynamic Auto-Generated Ophthalmic Product Image Engine
 * Automatically synthesizes crisp studio-grade vector product visuals for every
 * inventory item (including newly imported Excel stock items without a manual photo).
 * Usage: api/product-image.php?name=KEELER+SLITLAMP+(PSL)&brand=Keeler&cat=diagnostics&sku=UEC-033
 */
declare(strict_types=1);

header('Content-Type: image/svg+xml; charset=UTF-8');
header('Cache-Control: public, max-age=86400');
header('Access-Control-Allow-Origin: *');

$name  = trim((string)($_GET['name'] ?? 'Ophthalmic Instrument'));
$brand = trim((string)($_GET['brand'] ?? 'Unique Eye Centre'));
$cat   = strtolower(trim((string)($_GET['cat'] ?? 'diagnostics')));
$sku   = trim((string)($_GET['sku'] ?? 'UEC-OEM'));

$u = strtoupper($name);
$eName  = htmlspecialchars(mb_strimwidth($name, 0, 34, '…'), ENT_QUOTES, 'UTF-8');
$eBrand = htmlspecialchars(strtoupper(mb_strimwidth($brand, 0, 24, '')), ENT_QUOTES, 'UTF-8');
$eSku   = htmlspecialchars($sku, ENT_QUOTES, 'UTF-8');

// Category luxury studio lighting palettes
$palettes = [
    'diagnostics'    => ['#06132f', '#102a63', '#0ea5e9', '#38bdf8', 'DIAGNOSTIC INSTRUMENT'],
    'imaging'        => ['#071228', '#1f164a', '#8b5cf6', '#38bdf8', 'IMAGING & BIOMETRY'],
    'surgical'       => ['#140a1a', '#3b0f26', '#d41e28', '#fbbf24', 'OPHTHALMIC SURGICAL'],
    'consumables'    => ['#051f24', '#0b4546', '#10b981', '#5eead4', 'CLINICAL CONSUMABLE'],
    'optical_frames' => ['#0c1224', '#291c3a', '#f59e0b', '#fde68a', 'LUXURY EYEWEAR'],
    'optical_lab'    => ['#08192c', '#183b5c', '#0284c7', '#7dd3fc', 'OPTICAL LAB & DISPENSING'],
    'services'       => ['#081733', '#153466', '#d41e28', '#93c5fd', 'CLINICAL SERVICE']
];
[$bg1, $bg2, $acc1, $acc2, $catTag] = $palettes[$cat] ?? $palettes['diagnostics'];
$eCatTag = htmlspecialchars($catTag, ENT_QUOTES, 'UTF-8');

// Choose crisp domain-accurate ophthalmic hardware vector silhouette
if (preg_match('/FRAME|EYEWEAR|GLASS|SUNGLASS/', $u)) {
    // Luxury optical eyewear frame silhouette
    $art = <<<SVG
    <g transform="translate(300,185)">
      <ellipse cx="-82" cy="0" rx="68" ry="44" fill="rgba(255,255,255,0.08)" stroke="{$acc2}" stroke-width="6"/>
      <ellipse cx="82" cy="0" rx="68" ry="44" fill="rgba(255,255,255,0.08)" stroke="{$acc2}" stroke-width="6"/>
      <path d="M-14,-6 Q0,-22 14,-6" fill="none" stroke="{$acc1}" stroke-width="6" stroke-linecap="round"/>
      <line x1="-150" y1="-8" x2="-195" y2="-22" stroke="{$acc2}" stroke-width="5" stroke-linecap="round"/>
      <line x1="150" y1="-8" x2="195" y2="-22" stroke="{$acc2}" stroke-width="5" stroke-linecap="round"/>
      <path d="M-118,-18 L-92,-28" stroke="rgba(255,255,255,0.55)" stroke-width="4" stroke-linecap="round"/>
      <path d="M46,-18 L72,-28" stroke="rgba(255,255,255,0.55)" stroke-width="4" stroke-linecap="round"/>
    </g>
SVG;
} elseif (preg_match('/SLIT|OPM|FUNDUS|AUTOREF|TONOMETER|KERATOMETER|SYNOPTOPHORE|CVF|SCAN/', $u)) {
    // Ophthalmic diagnostic / slit-lamp optical station vector
    $art = <<<SVG
    <g transform="translate(300,192)">
      <rect x="-110" y="64" width="220" height="16" rx="8" fill="rgba(255,255,255,0.16)" stroke="{$acc2}" stroke-width="2"/>
      <rect x="-24" y="18" width="48" height="48" rx="8" fill="{$bg1}" stroke="{$acc2}" stroke-width="3"/>
      <rect x="-68" y="-66" width="136" height="88" rx="20" fill="rgba(255,255,255,0.09)" stroke="{$acc2}" stroke-width="3.5"/>
      <circle cx="0" cy="-22" r="32" fill="{$bg1}" stroke="{$acc1}" stroke-width="5"/>
      <circle cx="0" cy="-22" r="16" fill="{$acc2}" opacity="0.85"/>
      <circle cx="-8" cy="-30" r="5" fill="#ffffff"/>
      <line x1="68" y1="-22" x2="112" y2="-42" stroke="{$acc1}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="116" cy="-44" r="9" fill="{$acc2}"/>
      <line x1="-68" y1="-22" x2="-106" y2="-22" stroke="{$acc2}" stroke-width="4" stroke-dasharray="6 4"/>
    </g>
SVG;
} elseif (preg_match('/SURGERY|CATARACT|GLAUCOMA|DCR|LID SET|CTR|KIT/', $u)) {
    // Microsurgical stainless titanium ophthalmic instrument tray
    $art = <<<SVG
    <g transform="translate(300,190)">
      <rect x="-126" y="-58" width="252" height="118" rx="18" fill="rgba(255,255,255,0.07)" stroke="{$acc2}" stroke-width="3"/>
      <line x1="-90" y1="-26" x2="90" y2="-26" stroke="#e2e8f0" stroke-width="6" stroke-linecap="round"/>
      <line x1="-90" y1="0" x2="72" y2="0" stroke="{$acc2}" stroke-width="6" stroke-linecap="round"/>
      <line x1="-90" y1="26" x2="86" y2="26" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/>
      <circle cx="94" cy="0" r="12" fill="none" stroke="{$acc1}" stroke-width="4"/>
      <circle cx="-100" cy="-26" r="5" fill="{$acc1}"/>
      <circle cx="-100" cy="26" r="5" fill="{$acc1}"/>
    </g>
SVG;
} elseif (preg_match('/CHART|SNELLEN|TUMBLING|ISHIARA|ISHIHARA|VA/', $u)) {
    // Illuminated Snellen / Ishihara acuity chart
    $art = <<<SVG
    <g transform="translate(300,190)">
      <rect x="-76" y="-82" width="152" height="164" rx="14" fill="#f8fbff" stroke="{$acc2}" stroke-width="4"/>
      <text x="0" y="-34" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="44" fill="#040d24">E</text>
      <text x="0" y="2" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="24" fill="#0e2457">F P</text>
      <text x="0" y="30" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="17" fill="#0e2457">T O Z</text>
      <text x="0" y="54" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="13" fill="#d41e28">L P E D</text>
      <line x1="-48" y1="64" x2="48" y2="64" stroke="#10b981" stroke-width="3"/>
    </g>
SVG;
} elseif (preg_match('/SOLUTION|STRIP|DROP|PROBE|FRESHKON|HYDRA/', $u)) {
    // Sterile ophthalmic solution / clinical strip bottle
    $art = <<<SVG
    <g transform="translate(300,192)">
      <rect x="-36" y="-26" width="72" height="102" rx="16" fill="rgba(255,255,255,0.12)" stroke="{$acc2}" stroke-width="3.5"/>
      <rect x="-18" y="-56" width="36" height="30" rx="6" fill="{$acc1}"/>
      <polygon points="0,-84 -10,-60 10,-60" fill="{$acc2}"/>
      <rect x="-24" y="4" width="48" height="44" rx="6" fill="rgba(255,255,255,0.88)"/>
      <path d="M0,14 L0,38 M-12,26 L12,26" stroke="#d41e28" stroke-width="5" stroke-linecap="round"/>
    </g>
SVG;
} else {
    // Handheld Keeler/Heine ophthalmoscope & optical eye reticle
    $art = <<<SVG
    <g transform="translate(300,188)">
      <path d="M-138,0 Q0,-86 138,0 Q0,86 -138,0 Z" fill="rgba(255,255,255,0.08)" stroke="{$acc2}" stroke-width="4.5"/>
      <circle cx="0" cy="0" r="46" fill="{$bg1}" stroke="{$acc1}" stroke-width="5"/>
      <circle cx="0" cy="0" r="24" fill="{$acc2}" opacity="0.28"/>
      <path d="M0,-22 L0,22 M-22,0 L22,0" stroke="{$acc2}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="-14" cy="-14" r="6" fill="#ffffff"/>
    </g>
SVG;
}

echo <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="420" viewBox="0 0 600 420" role="img" aria-label="{$eName}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{$bg1}"/>
      <stop offset="100%" stop-color="{$bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="44%" r="48%">
      <stop offset="0%" stop-color="{$acc1}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="{$acc1}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="420" fill="url(#bg)"/>
  <rect width="600" height="420" fill="url(#glow)"/>
  <g stroke="rgba(255,255,255,0.06)" stroke-width="1">
    <line x1="0" y1="70" x2="600" y2="70"/><line x1="0" y1="312" x2="600" y2="312"/>
  </g>
  <!-- Top Brand & SKU Pills -->
  <rect x="24" y="22" width="186" height="28" rx="14" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.20)"/>
  <text x="38" y="40" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="11" fill="{$acc2}" letter-spacing="1.1">{$eBrand}</text>
  <text x="574" y="40" text-anchor="end" font-family="monospace" font-weight="700" font-size="11" fill="rgba(226,238,255,0.68)">{$eSku}</text>

  <!-- Studio Ophthalmic Artwork -->
  {$art}

  <!-- Bottom Label Strip -->
  <rect x="0" y="314" width="600" height="106" fill="rgba(4,11,29,0.78)"/>
  <text x="28" y="343" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="11" fill="{$acc2}" letter-spacing="1.4">{$eCatTag} · UNIQUE EYE CENTRE LTD</text>
  <text x="28" y="376" font-family="Outfit,Inter,Arial,sans-serif" font-weight="900" font-size="22" fill="#ffffff">{$eName}</text>
  <text x="28" y="399" font-family="Inter,Arial,sans-serif" font-weight="600" font-size="11.5" fill="rgba(226,238,255,0.72)">Authentic Clinical Stock · Nationwide Delivery &amp; Backorder Support</text>
</svg>
SVG;
