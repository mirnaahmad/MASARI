$src = (Get-ChildItem 'C:\Users\TECHNO\Downloads\Telegram Desktop' -Filter '05_*' |
  Where-Object { $_.Extension -eq '.png' } |
  Select-Object -First 1).FullName
$dst = 'C:\Users\TECHNO\MASARI\.tmp\board-all.png'

Add-Type -AssemblyName System.Drawing

$image = [System.Drawing.Image]::FromFile($src)
$outW = 1200
$outH = [int]($image.Height * $outW / $image.Width)

$bitmap = New-Object System.Drawing.Bitmap $outW, $outH
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$graphics.DrawImage($image, 0, 0, $outW, $outH)

$bitmap.Save($dst, [System.Drawing.Imaging.ImageFormat]::Png)

$graphics.Dispose()
$bitmap.Dispose()
$image.Dispose()

Write-Output "saved $dst"
