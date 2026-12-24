Add-Type -AssemblyName System.Drawing
$source = [System.Drawing.Bitmap]::new((Join-Path $PSScriptRoot 'emotsii-icon.png'))
$output = [System.Drawing.Bitmap]::new($source.Width,$source.Height,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
try {
  for ($y=0; $y -lt $source.Height; $y++) {
    for ($x=0; $x -lt $source.Width; $x++) {
      $p=$source.GetPixel($x,$y)
      if ($p.A -eq 0) { continue }
      $h=(($x/$source.Width)*210 + ($y/$source.Height)*240 + 315) % 360
      $v=[Math]::Min(1.0,0.48+([Math]::Max($p.R,[Math]::Max($p.G,$p.B))/255)*0.78)
      $c=$v*0.82; $q=$c*(1-[Math]::Abs((($h/60)%2)-1)); $m=$v-$c
      $rgb=switch ([int][Math]::Floor($h/60)) {
        0 { @($c,$q,0) }; 1 { @($q,$c,0) }; 2 { @(0,$c,$q) }
        3 { @(0,$q,$c) }; 4 { @($q,0,$c) }; 5 { @($c,0,$q) }
      }
      $color=[System.Drawing.Color]::FromArgb($p.A,[int](255*($rgb[0]+$m)),[int](255*($rgb[1]+$m)),[int](255*($rgb[2]+$m)))
      $output.SetPixel($x,$y,$color)
    }
  }
  $output.Save((Join-Path $PSScriptRoot 'emotsii-rainbow.png'),[System.Drawing.Imaging.ImageFormat]::Png)
} finally { $output.Dispose(); $source.Dispose() }
