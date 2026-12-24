Add-Type -AssemblyName System.Drawing
$source=[System.Drawing.Bitmap]::new((Join-Path $PSScriptRoot 'emotsii-rainbow.png'))
try {
  foreach ($spec in @(@(192,'icon-192.png',0.82),@(512,'icon-512.png',0.82),@(512,'icon-maskable-512.png',0.64))) {
    $size=[int]$spec[0]; $bitmap=[System.Drawing.Bitmap]::new($size,$size)
    $g=[System.Drawing.Graphics]::FromImage($bitmap)
    try {
      $g.SmoothingMode=[System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
      $g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $rect=[System.Drawing.Rectangle]::new(0,0,$size,$size)
      $brush=[System.Drawing.Drawing2D.LinearGradientBrush]::new($rect,[System.Drawing.Color]::FromArgb(42,24,65),[System.Drawing.Color]::FromArgb(22,18,36),45)
      try { $g.FillRectangle($brush,$rect) } finally { $brush.Dispose() }
      $height=[int]($size*[double]$spec[2]); $width=[int]($height*$source.Width/$source.Height)
      $target=[System.Drawing.Rectangle]::new([int](($size-$width)/2),[int](($size-$height)/2),$width,$height)
      $g.DrawImage($source,$target)
      $bitmap.Save((Join-Path $PSScriptRoot $spec[1]),[System.Drawing.Imaging.ImageFormat]::Png)
    } finally { $g.Dispose(); $bitmap.Dispose() }
  }
} finally { $source.Dispose() }
