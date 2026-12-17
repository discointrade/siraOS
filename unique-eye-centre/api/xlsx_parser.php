<?php
/**
 * Zero-Dependency Native Excel (.xlsx) & CSV Stock Inventory Importer
 * Parses exact company format:
 *   S/N | DESCRIPTION | QUANTITY | UNIT PRICE | LINE TOTAL | [BACKORDER LEAD TIME] | [CATEGORY] | [BRAND]
 */
declare(strict_types=1);

class UecExcelParser
{
    public static function parseFile(string $tmpPath, string $origName): array
    {
        $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
        if ($ext === 'xlsx') {
            $rawRows = self::readXlsxRows($tmpPath);
        } elseif ($ext === 'csv' || $ext === 'txt' || $ext === 'tsv') {
            $rawRows = self::readCsvRows($tmpPath);
        } else {
            // Attempt xlsx zip first, then csv fallback
            $rawRows = self::readXlsxRows($tmpPath);
            if (empty($rawRows)) $rawRows = self::readCsvRows($tmpPath);
        }

        if (empty($rawRows)) {
            throw new RuntimeException('Uploaded spreadsheet appears empty or unreadable. Upload .xlsx or .csv format.');
        }

        return self::normalizeInventoryRows($rawRows);
    }

    private static function readCsvRows(string $path): array
    {
        $rows = [];
        $fh = @fopen($path, 'rb');
        if (!$fh) return [];
        $first = fgets($fh);
        rewind($fh);
        $delim = (substr_count((string)$first, "\t") > substr_count((string)$first, ',')) ? "\t" : ',';
        while (($r = fgetcsv($fh, 0, $delim)) !== false) {
            $rows[] = array_map(static fn($v) => trim((string)$v), $r);
        }
        fclose($fh);
        return $rows;
    }

    private static function colLettersToIndex(string $letters): int
    {
        $letters = strtoupper($letters);
        $idx = 0;
        for ($i = 0, $n = strlen($letters); $i < $n; $i++) {
            $idx = $idx * 26 + (ord($letters[$i]) - 64);
        }
        return $idx - 1;
    }

    private static function readXlsxRows(string $path): array
    {
        if (!class_exists('ZipArchive')) {
            throw new RuntimeException('PHP ZipArchive extension unavailable for .xlsx files — upload CSV instead.');
        }
        $zip = new ZipArchive();
        if ($zip->open($path) !== true) return [];

        // 1. Read shared strings table if present
        $shared = [];
        $ssXml = $zip->getFromName('xl/sharedStrings.xml');
        if ($ssXml !== false) {
            $xml = @simplexml_load_string($ssXml);
            if ($xml) {
                foreach ($xml->si as $si) {
                    if (isset($si->t)) {
                        $shared[] = (string)$si->t;
                    } else {
                        $txt = '';
                        foreach ($si->r as $r) $txt .= (string)$r->t;
                        $shared[] = $txt;
                    }
                }
            }
        }

        // 2. Locate first worksheet XML
        $sheetXml = $zip->getFromName('xl/worksheets/sheet1.xml');
        if ($sheetXml === false) {
            for ($i = 0; $i < $zip->numFiles; $i++) {
                $name = $zip->getNameIndex($i);
                if (preg_match('#^xl/worksheets/sheet\d+\.xml$#i', (string)$name)) {
                    $sheetXml = $zip->getFromName((string)$name);
                    break;
                }
            }
        }
        $zip->close();
        if ($sheetXml === false) return [];

        $sx = @simplexml_load_string($sheetXml);
        if (!$sx || !isset($sx->sheetData)) return [];

        $rows = [];
        foreach ($sx->sheetData->row as $row) {
            $arr = [];
            foreach ($row->c as $c) {
                $ref = (string)$c['r'];
                $colLetters = preg_replace('/\d+/', '', $ref);
                $colIdx = $colLetters ? self::colLettersToIndex($colLetters) : count($arr);
                $type = (string)$c['t'];
                $val = '';
                if ($type === 's') {
                    $siIdx = (int)$c->v;
                    $val = $shared[$siIdx] ?? '';
                } elseif ($type === 'inlineStr') {
                    $val = (string)$c->is->t;
                } else {
                    $val = (string)$c->v;
                }
                while (count($arr) < $colIdx) $arr[] = '';
                $arr[$colIdx] = trim($val);
            }
            $rows[] = $arr;
        }
        return $rows;
    }

    private static function parseNumber($v): float
    {
        $clean = preg_replace('/[^0-9.\-]/', '', (string)$v);
        return $clean === '' ? 0.0 : (float)$clean;
    }

    public static function inferCategoryAndBrand(string $desc): array
    {
        $u = strtoupper($desc);
        $brand = 'Unique Eye Supply';
        if (str_contains($u, 'KEELER')) $brand = 'Keeler';
        elseif (str_contains($u, 'ICARE')) $brand = 'iCare';
        elseif (str_contains($u, 'HEINE')) $brand = 'Heine';
        elseif (str_contains($u, 'WELCH')) $brand = 'Welch Allyn';
        elseif (str_contains($u, 'VOLK')) $brand = 'Volk';
        elseif (str_contains($u, 'CANON')) $brand = 'Canon';
        elseif (str_contains($u, 'SONOMED')) $brand = 'Sonomed';
        elseif (str_contains($u, 'TOPCON')) $brand = 'Topcon';
        elseif (str_contains($u, 'ZEIZZ') || str_contains($u, 'ZEISS')) $brand = 'Zeiss';
        elseif (str_contains($u, 'LABOMED')) $brand = 'Labomed';
        elseif (str_contains($u, 'SK MED')) $brand = 'SK Med';
        elseif (str_contains($u, 'G-MEDICS') || str_contains($u, 'GMEDICS')) $brand = 'G-medics';
        elseif (str_contains($u, 'FRESHKON')) $brand = 'FreshKon';
        elseif (str_contains($u, 'LUMINOUS')) $brand = 'Luminous';
        elseif (str_contains($u, 'SCAN OPTICS')) $brand = 'Scan Optics';

        $cat = 'diagnostics';
        if (preg_match('/FRAME|GLASS|EYEWEAR|LENS\b|SUNGLASS|CONTACT LENS|HYDRA|FRESHKON|FRAME STAND|FRAME HEATER/', $u)) {
            $cat = preg_match('/FRAME\s+(HEATER|STAND)|TRIAL\s+FRAME/', $u) ? 'optical_lab' : 'optical_frames';
            if (str_contains($u, 'SOLUTION') || str_contains($u, 'PROBE') || str_contains($u, 'STRIP')) $cat = 'consumables';
        } elseif (preg_match('/FUNDUS|SCAN|AUTOREF|CVF|OPM|KERATOMETER|SYNOPTOPHORE|OCT/', $u)) {
            $cat = 'imaging';
        } elseif (preg_match('/SURGERY|CATARACT|GLAUCOMA SET|DCR SET|LID SET|CTR|FOREIGN BODY|CAPSULAR/', $u)) {
            $cat = 'surgical';
        } elseif (preg_match('/STRIP|SOLUTION|PROBE|CHART|TUMBLING|SNELLEN|ISHIARA|ISHIHARA|MODEL EYE|SCHEMATIC|ARTIFICIAL EYE|OPTIC NERVE/', $u)) {
            $cat = 'consumables';
        } elseif (preg_match('/DRILLING|GROOVING|FORCIMETER|STOOL|TABLE|TLC|HEATER|MAGNIFY/', $u)) {
            $cat = 'optical_lab';
        }

        return [$cat, $brand];
    }

    private static function normalizeInventoryRows(array $rawRows): array
    {
        // Locate header row containing DESCRIPTION (supports row 1 title like "STOCK INVENTORY REPORT" + row 2 headers)
        $headerIdx = -1;
        $colMap = ['sn' => 0, 'description' => 1, 'quantity' => 2, 'unit_price' => 3, 'line_total' => 4, 'backorder_lead_time' => -1, 'category' => -1, 'brand' => -1];
        foreach ($rawRows as $i => $row) {
            $upper = array_map(static fn($x) => strtoupper(trim((string)$x)), $row);
            foreach ($upper as $ci => $cell) {
                if (in_array($cell, ['DESCRIPTION', 'ITEM DESCRIPTION', 'PRODUCT', 'PRODUCT NAME', 'ITEM'], true)) {
                    $headerIdx = $i;
                    break;
                }
            }
            if ($headerIdx >= 0) {
                foreach ($upper as $ci => $cell) {
                    if (preg_match('/^S\/?N$|^NO\.?$|^#$/', $cell)) $colMap['sn'] = $ci;
                    elseif (preg_match('/DESCRIPTION|PRODUCT|ITEM/', $cell)) $colMap['description'] = $ci;
                    elseif (preg_match('/QUANT|QTY|STOCK/', $cell)) $colMap['quantity'] = $ci;
                    elseif (preg_match('/UNIT\s*PRICE|PRICE|RATE/', $cell)) $colMap['unit_price'] = $ci;
                    elseif (preg_match('/LINE\s*TOTAL|TOTAL|AMOUNT/', $cell)) $colMap['line_total'] = $ci;
                    elseif (preg_match('/BACKORDER|LEAD\s*TIME|DELIVERY/', $cell)) $colMap['backorder_lead_time'] = $ci;
                    elseif (preg_match('/CATEGORY|DEPT/', $cell)) $colMap['category'] = $ci;
                    elseif (preg_match('/BRAND|OEM|MAKER/', $cell)) $colMap['brand'] = $ci;
                }
                break;
            }
        }

        $startRow = $headerIdx >= 0 ? $headerIdx + 1 : 0;
        $items = [];
        $autoSn = 1;

        for ($i = $startRow, $n = count($rawRows); $i < $n; $i++) {
            $r = $rawRows[$i];
            $desc = trim((string)($r[$colMap['description']] ?? ''));
            if ($desc === '' || strtoupper($desc) === 'TOTAL' || strtoupper($desc) === 'GRAND TOTAL') {
                continue;
            }
            $rawSn = trim((string)($r[$colMap['sn']] ?? ''));
            $sn = ($rawSn !== '' && is_numeric($rawSn)) ? (int)$rawSn : $autoSn;
            $qty = (int)round(self::parseNumber($r[$colMap['quantity']] ?? 0));
            if ($qty < 0) $qty = 0;
            $unitPrice = round(self::parseNumber($r[$colMap['unit_price']] ?? 0), 2);
            $lineTotal = round($qty * $unitPrice, 2);

            [$inferredCat, $inferredBrand] = self::inferCategoryAndBrand($desc);
            $cat = ($colMap['category'] >= 0 && !empty($r[$colMap['category']]))
                ? strtolower(trim((string)$r[$colMap['category']]))
                : $inferredCat;
            $brand = ($colMap['brand'] >= 0 && !empty($r[$colMap['brand']]))
                ? trim((string)$r[$colMap['brand']])
                : $inferredBrand;
            $lead = ($colMap['backorder_lead_time'] >= 0 && !empty($r[$colMap['backorder_lead_time']]))
                ? trim((string)$r[$colMap['backorder_lead_time']])
                : self::defaultLeadTime($unitPrice, $cat);

            $slug = preg_replace('/[^A-Z0-9]+/', '', strtoupper($desc));
            $sku = 'UEC-' . str_pad((string)$autoSn, 3, '0', STR_PAD_LEFT) . '-' . substr($slug ?: 'ITEM', 0, 6);

            $items[] = [
                'sn' => $autoSn,
                'excel_sn' => $sn,
                'sku' => $sku,
                'description' => $desc,
                'quantity' => $qty,
                'unit_price' => $unitPrice,
                'line_total' => $lineTotal,
                'category' => $cat,
                'brand' => $brand,
                'backorder_lead_time' => $lead,
                'allow_backorder' => 1
            ];
            $autoSn++;
        }
        return $items;
    }

    public static function defaultLeadTime(float $unitPrice, string $cat): string
    {
        if ($unitPrice >= 5000000 || $cat === 'imaging') return '3–4 Weeks';
        if ($unitPrice >= 1000000) return '2–3 Weeks';
        if ($cat === 'consumables' || $cat === 'optical_frames') return '5–7 Days';
        return '10–14 Days';
    }
}
