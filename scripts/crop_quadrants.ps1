Add-Type -AssemblyName System.Drawing

$srcPath = Join-Path (Get-Location) "public\images\slider_quadrants.jpg"
$src = [System.Drawing.Bitmap]::FromFile($srcPath)

$w = $src.Width
$h = $src.Height

Write-Host "Source dimensions: $w x $h"

# Half dimensions
$halfW = [math]::Floor($w / 2)
$halfH = [math]::Floor($h / 2)

# Quadrant 1: Top-Left (Couple)
$rect1 = New-Object System.Drawing.Rectangle(0, 0, $halfW, $halfH)
$bmp1 = $src.Clone($rect1, $src.PixelFormat)
$outPath1 = Join-Path (Get-Location) "public\images\hero-slide-1-couple.jpg"
$bmp1.Save($outPath1, [System.Drawing.Imaging.ImageFormat]::Jpeg)
$bmp1.Dispose()

# Quadrant 2: Top-Right (Mountain Dock & Sunflower)
$rect2 = New-Object System.Drawing.Rectangle($halfW, 0, ($w - $halfW), $halfH)
$bmp2 = $src.Clone($rect2, $src.PixelFormat)
$outPath2 = Join-Path (Get-Location) "public\images\hero-slide-2-mountain-dock.jpg"
$bmp2.Save($outPath2, [System.Drawing.Imaging.ImageFormat]::Jpeg)
$bmp2.Dispose()

# Quadrant 3: Bottom-Left (Collage 9-grid & Sunset)
$rect3 = New-Object System.Drawing.Rectangle(0, $halfH, $halfW, ($h - $halfH))
$bmp3 = $src.Clone($rect3, $src.PixelFormat)
$outPath3 = Join-Path (Get-Location) "public\images\hero-slide-3-collage.jpg"
$bmp3.Save($outPath3, [System.Drawing.Imaging.ImageFormat]::Jpeg)
$bmp3.Dispose()

# Quadrant 4: Bottom-Right (Good Vibes & Botanical Leaf)
$rect4 = New-Object System.Drawing.Rectangle($halfW, $halfH, ($w - $halfW), ($h - $halfH))
$bmp4 = $src.Clone($rect4, $src.PixelFormat)
$outPath4 = Join-Path (Get-Location) "public\images\hero-slide-4-good-vibes.jpg"
$bmp4.Save($outPath4, [System.Drawing.Imaging.ImageFormat]::Jpeg)
$bmp4.Dispose()

$src.Dispose()

Write-Host "Successfully cropped all 4 slides!"
