$path = "c:\Users\admin2\Desktop\TIRAZ NEW\src\assets\logo_final.png"
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile($path)
$bmp = New-Object System.Drawing.Bitmap($img)
$p = $bmp.GetPixel(0,0)
Write-Output "$($p.R),$($p.G),$($p.B)"
$bmp.Dispose()
$img.Dispose()
