param([Parameter(Mandatory=$true)][string]$Source)
Add-Type -AssemblyName System.Drawing
$original = [System.Drawing.Bitmap]::new($Source)
try {
  $clean = [System.Drawing.Bitmap]::new($original.Width, $original.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $left = $original.Width; $top = $original.Height; $right = 0; $bottom = 0
  for ($y = 0; $y -lt $original.Height; $y++) {
    for ($x = 0; $x -lt $original.Width; $x++) {
      $pixel = $original.GetPixel($x, $y)
      $brightness = [Math]::Max([int]$pixel.R, [Math]::Max([int]$pixel.G, [int]$pixel.B))
      $alpha = [int][Math]::Min(255, [Math]::Max(0, ($brightness - 32) * 255 / 40))
      if ($alpha -gt 0) {
        $clean.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, $pixel.R, $pixel.G, $pixel.B))
      }
      if ($brightness -gt 70) {
        $left = [Math]::Min($left, $x); $right = [Math]::Max($right, $x)
        $top = [Math]::Min($top, $y); $bottom = [Math]::Max($bottom, $y)
      }
    }
  }
  $left = [Math]::Max(0, $left - 10); $top = [Math]::Max(0, $top - 10)
  $right = [Math]::Min($original.Width - 1, $right + 10); $bottom = [Math]::Min($original.Height - 1, $bottom + 10)
  $rect = [System.Drawing.Rectangle]::new($left, $top, ($right-$left+1), ($bottom-$top+1))
  $cropped = $clean.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  try { $cropped.Save((Join-Path $PSScriptRoot 'emotsii-icon.png'), [System.Drawing.Imaging.ImageFormat]::Png) }
  finally { $cropped.Dispose(); $clean.Dispose() }
} finally { $original.Dispose() }
