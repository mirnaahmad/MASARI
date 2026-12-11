param(
  [string]$Src,
  [string]$Dst,
  [int]$X = 0,
  [int]$Y = 0,
  [int]$W = 0,
  [int]$H = 0,
  [int]$OutW = 0,
  [int]$OutH = 0
)

Add-Type -AssemblyName System.Drawing

$image = [System.Drawing.Image]::FromFile($Src)

if ($W -le 0) { $W = $image.Width }
if ($H -le 0) { $H = $image.Height }
if ($OutW -le 0) { $OutW = $W }
if ($OutH -le 0) { $OutH = $H }

$bitmap = New-Object System.Drawing.Bitmap $OutW, $OutH
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

$srcRect = New-Object System.Drawing.Rectangle $X, $Y, $W, $H
$dstRect = New-Object System.Drawing.Rectangle 0, 0, $OutW, $OutH
$graphics.DrawImage($image, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)

$bitmap.Save($Dst, [System.Drawing.Imaging.ImageFormat]::Png)

$graphics.Dispose()
$bitmap.Dispose()
$image.Dispose()

Write-Output "saved $Dst"
