# Generates the PNG app icons in public/icons from the LittleSteps icon
# (design canvas "LittleSteps & Ensayo Lab: icon ideas", direction B).
# Colours are the light tokens in src/styles.css: paper, highlighter, moss.
# Run with: npm run icons
Add-Type -AssemblyName System.Drawing
$out = Join-Path $PSScriptRoot '..\public\icons'
New-Item -ItemType Directory -Force $out | Out-Null

function New-Icon([int]$size, [string]$name) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $paper = [System.Drawing.Color]::FromArgb(0xF6, 0xF7, 0xF4)
  $highlighter = [System.Drawing.Color]::FromArgb(0xF5, 0xD7, 0x6E)
  $moss = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(0x2F, 0x5F, 0x4F))
  # Full-bleed paper, so the same file works as a maskable icon (the phone adds its own corners).
  $g.Clear($paper)
  # Drawn on a 120-unit grid. The mark is centred and scaled to 80%, so it stays
  # inside Android's safe zone (the middle 80% circle) when the icon is masked.
  $g.ScaleTransform($size / 120.0, $size / 120.0)
  $g.TranslateTransform(60, 60)
  $g.ScaleTransform(0.8, 0.8)
  $g.TranslateTransform(-56, -64)
  # The steps already taken, on the highlighter.
  $pen = New-Object System.Drawing.Pen $highlighter, 20
  $pen.StartCap = 'Round'; $pen.EndCap = 'Round'
  $g.DrawLine($pen, 22, 90, 64, 60)
  foreach ($d in @(@(24, 88, 5), @(42, 76, 6.5), @(62, 61, 8.5), @(88, 40, 12))) {
    $r = $d[2]
    $g.FillEllipse($moss, $d[0] - $r, $d[1] - $r, 2 * $r, 2 * $r)
  }
  $bmp.Save((Join-Path $out $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $pen.Dispose(); $moss.Dispose(); $g.Dispose(); $bmp.Dispose()
}

New-Icon 192 'icon-192.png'
New-Icon 512 'icon-512.png'
New-Icon 180 'apple-touch-icon.png'
