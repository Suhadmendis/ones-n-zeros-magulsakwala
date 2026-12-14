<?php
/**
 * generate-images.php
 * Generates public/og-image.png and public/logo.png for Magul Sakwala.
 * Uses PHP GD + FreeType. Run from repo root: php tools/generate-images.php
 */

$publicDir = __DIR__ . '/../public';

// ---------------------------------------------------------------------------
// Font paths
// ---------------------------------------------------------------------------
$fontBold   = '/System/Library/Fonts/Supplemental/Georgia Bold.ttf';
$fontRegular = '/System/Library/Fonts/Supplemental/Georgia.ttf';
$fontItalic  = '/System/Library/Fonts/Supplemental/Georgia Italic.ttf';

// Fall back to Arial if Georgia somehow isn't present
if (!file_exists($fontBold))   $fontBold   = '/System/Library/Fonts/Supplemental/Arial Bold.ttf';
if (!file_exists($fontRegular)) $fontRegular = '/System/Library/Fonts/Supplemental/Arial.ttf';
if (!file_exists($fontItalic))  $fontItalic  = $fontRegular;

// ---------------------------------------------------------------------------
// Colour palette
// ---------------------------------------------------------------------------
// Background: deep midnight navy
define('BG_R', 15);  define('BG_G', 15);  define('BG_B', 40);

// Gold (primary brand)
define('GOLD_R', 212); define('GOLD_G', 175); define('GOLD_B', 55);

// Coral / warm accent
define('CORAL_R', 232); define('CORAL_G', 100); define('CORAL_B', 60);

// Muted gold (for borders / decorative lines)
define('MUTED_R', 160); define('MUTED_G', 130); define('MUTED_B', 40);

// Off-white subtitle text
define('WHITE_R', 230); define('WHITE_G', 220); define('WHITE_B', 200);

// ---------------------------------------------------------------------------
// Helper: allocate colour
// ---------------------------------------------------------------------------
function col($img, $r, $g, $b, $alpha = 0) {
    return imagecolorallocatealpha($img, $r, $g, $b, $alpha);
}

// ---------------------------------------------------------------------------
// Helper: centred imagettftext
// ---------------------------------------------------------------------------
function centredText($img, $size, $font, $y, $text, $colour, $width) {
    $bbox = imagettfbbox($size, 0, $font, $text);
    $tw   = $bbox[2] - $bbox[0];
    $x    = ($width - $tw) / 2;
    imagettftext($img, $size, 0, (int)$x, (int)$y, $colour, $font, $text);
}

// ---------------------------------------------------------------------------
// 1. og-image.png  — 1200 × 630
// ---------------------------------------------------------------------------
function makeOgImage($publicDir, $fontBold, $fontRegular, $fontItalic) {
    $w = 1200; $h = 630;
    $img = imagecreatetruecolor($w, $h);
    imagesavealpha($img, true);

    // --- Background gradient (simulated with horizontal bands) ---
    for ($y = 0; $y < $h; $y++) {
        $t  = $y / $h;
        $r  = (int)(BG_R + $t * 8);
        $g  = (int)(BG_G + $t * 5);
        $b  = (int)(BG_B + $t * 20);
        $lc = imagecolorallocate($img, $r, $g, $b);
        imageline($img, 0, $y, $w, $y, $lc);
    }

    // --- Outer decorative border (double line, gold) ---
    $gold  = col($img, GOLD_R, GOLD_G, GOLD_B);
    $muted = col($img, MUTED_R, MUTED_G, MUTED_B, 60);

    $margin = 24;
    imagerectangle($img, $margin,     $margin,     $w - $margin,     $h - $margin,     $gold);
    imagerectangle($img, $margin + 6, $margin + 6, $w - $margin - 6, $h - $margin - 6, $muted);

    // --- Corner diamond ornaments ---
    $dm = $margin + 3;  // diamond centre offset
    $ds = 8;            // half-size of diamond
    $corners = [
        [$dm, $dm], [$w - $dm, $dm],
        [$dm, $h - $dm], [$w - $dm, $h - $dm],
    ];
    foreach ($corners as [$cx, $cy]) {
        $pts = [$cx, $cy - $ds,  $cx + $ds, $cy,  $cx, $cy + $ds,  $cx - $ds, $cy];
        imagefilledpolygon($img, $pts, $gold);
    }

    // --- Thin horizontal rule under title area ---
    $ruleY  = 370;
    $ruleX1 = 120; $ruleX2 = $w - 120;
    $coral  = col($img, CORAL_R, CORAL_G, CORAL_B);
    imageline($img, $ruleX1, $ruleY, $ruleX2, $ruleY, $gold);
    imageline($img, $ruleX1 + 40, $ruleY + 4, $ruleX2 - 40, $ruleY + 4, $coral);

    // --- Small decorative dot cluster on the rule ---
    $dotY = $ruleY + 2;
    for ($i = -2; $i <= 2; $i++) {
        $dotX = $w / 2 + $i * 16;
        imagefilledellipse($img, (int)$dotX, $dotY, 5, 5, $gold);
    }
    imagefilledellipse($img, (int)($w / 2), $dotY, 8, 8, $coral);

    // --- Main title: "Magul Sakwala" ---
    $titleSize = 86;
    $titleY    = 260;
    $goldText  = col($img, GOLD_R, GOLD_G, GOLD_B);
    centredText($img, $titleSize, $fontBold, $titleY, 'Magul Sakwala', $goldText, $w);

    // Subtle shadow / glow — draw slightly offset in dark coral first
    $shadow = col($img, 80, 30, 10, 80);
    $bbox   = imagettfbbox($titleSize, 0, $fontBold, 'Magul Sakwala');
    $tw     = $bbox[2] - $bbox[0];
    $tx     = ($w - $tw) / 2;
    imagettftext($img, $titleSize, 0, (int)$tx + 2, (int)$titleY + 3, $shadow, $fontBold, 'Magul Sakwala');
    centredText($img, $titleSize, $fontBold, $titleY, 'Magul Sakwala', $goldText, $w);

    // --- Subtitle ---
    $subSize  = 30;
    $subY     = 320;
    $subColor = col($img, WHITE_R, WHITE_G, WHITE_B);
    centredText($img, $subSize, $fontItalic, $subY, "Sri Lanka's Trusted Matrimonial Service", $subColor, $w);

    // --- Domain watermark bottom-right ---
    $domSize  = 20;
    $domColor = col($img, GOLD_R, GOLD_G, GOLD_B, 40);
    $domText  = 'magulsakwala.lk';
    $bbox2    = imagettfbbox($domSize, 0, $fontRegular, $domText);
    $dtw      = $bbox2[2] - $bbox2[0];
    $dx       = $w - $margin - 16 - $dtw;
    $dy       = $h - $margin - 14;
    imagettftext($img, $domSize, 0, (int)$dx, (int)$dy, $domColor, $fontRegular, $domText);

    // --- Output ---
    $path = $publicDir . '/og-image.png';
    imagepng($img, $path, 9);
    @imagedestroy($img); // no-op in PHP 8.0+, suppressed deprecation warning
    echo "Created: $path\n";
}

// ---------------------------------------------------------------------------
// 2. logo.png  — 300 × 300
// ---------------------------------------------------------------------------
function makeLogoImage($publicDir, $fontBold, $fontRegular) {
    $w = 300; $h = 300;
    $img = imagecreatetruecolor($w, $h);
    imagesavealpha($img, true);

    // --- Background gradient ---
    for ($y = 0; $y < $h; $y++) {
        $t  = $y / $h;
        $r  = (int)(BG_R + $t * 10);
        $g  = (int)(BG_G + $t * 8);
        $b  = (int)(BG_B + $t * 25);
        $lc = imagecolorallocate($img, $r, $g, $b);
        imageline($img, 0, $y, $w, $y, $lc);
    }

    $gold  = col($img, GOLD_R, GOLD_G, GOLD_B);
    $coral = col($img, CORAL_R, CORAL_G, CORAL_B);
    $muted = col($img, MUTED_R, MUTED_G, MUTED_B, 50);

    // --- Outer circular border ---
    $cx = $w / 2; $cy = $h / 2;
    $r1 = 138; $r2 = 130;
    imageellipse($img, (int)$cx, (int)$cy, $r1 * 2, $r1 * 2, $gold);
    imageellipse($img, (int)$cx, (int)$cy, $r2 * 2, $r2 * 2, $muted);

    // --- Inner square border ---
    $sq = 90;
    imagerectangle($img, (int)($cx - $sq), (int)($cy - $sq),
                         (int)($cx + $sq), (int)($cy + $sq), $muted);

    // --- Corner ticks on square ---
    $tickLen = 14;
    $corners = [
        [$cx - $sq, $cy - $sq, 1, 1],
        [$cx + $sq, $cy - $sq, -1, 1],
        [$cx - $sq, $cy + $sq, 1, -1],
        [$cx + $sq, $cy + $sq, -1, -1],
    ];
    foreach ($corners as [$x0, $y0, $dx, $dy]) {
        imageline($img, (int)$x0, (int)$y0, (int)($x0 + $dx * $tickLen), (int)$y0, $gold);
        imageline($img, (int)$x0, (int)$y0, (int)$x0, (int)($y0 + $dy * $tickLen), $gold);
    }

    // --- "MS" monogram ---
    $monoSize = 90;
    $monoY    = (int)($cy + 32);
    $goldText = col($img, GOLD_R, GOLD_G, GOLD_B);
    $shadow   = col($img, 80, 30, 10, 90);
    // shadow pass
    $bbox = imagettfbbox($monoSize, 0, $fontBold, 'MS');
    $tw   = $bbox[2] - $bbox[0];
    $mx   = ($w - $tw) / 2;
    imagettftext($img, $monoSize, 0, (int)$mx + 2, $monoY + 3, $shadow, $fontBold, 'MS');
    imagettftext($img, $monoSize, 0, (int)$mx, $monoY, $goldText, $fontBold, 'MS');

    // --- "Magul Sakwala" in small text below ---
    $tagSize  = 14;
    $tagY     = (int)($cy + 72);
    $tagColor = col($img, WHITE_R, WHITE_G, WHITE_B, 20);
    centredText($img, $tagSize, $fontRegular, $tagY, 'MAGUL SAKWALA', $tagColor, $w);

    // --- Small coral dot accent at top of circle ---
    imagefilledellipse($img, (int)$cx, (int)($cy - 130), 7, 7, $coral);
    imagefilledellipse($img, (int)($cx - 130), (int)$cy,  7, 7, $coral);
    imagefilledellipse($img, (int)($cx + 130), (int)$cy,  7, 7, $coral);
    imagefilledellipse($img, (int)$cx, (int)($cy + 130), 7, 7, $gold);

    // --- Output ---
    $path = $publicDir . '/logo.png';
    imagepng($img, $path, 9);
    @imagedestroy($img); // no-op in PHP 8.0+, suppressed deprecation warning
    echo "Created: $path\n";
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------
makeOgImage($publicDir, $fontBold, $fontRegular, $fontItalic);
makeLogoImage($publicDir, $fontBold, $fontRegular);
echo "Done.\n";
