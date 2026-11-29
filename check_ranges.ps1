$utf8 = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("$PSScriptRoot\dungeon_orig_utf8.js", $utf8)

function showRange($a, $b) {
    Write-Host "=== RANGE $a .. $b ==="
    for ($i = $a; $i -le $b; $i++) {
        Write-Host "$i : $($lines[$i - 1])"
    }
}

showRange 2070 2085
showRange 2590 2600
showRange 2922 2936
showRange 3160 3175
showRange 3765 3785
showRange 4110 4125
showRange 4380 4389
