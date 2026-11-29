$orig = git show 86a6ea0:js/dungeon.js
$lines = $orig -split "`n"
Write-Host "Total lines in 86a6ea0: $($lines.Count)"
for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -match 'DUNGEON' -and $lines[$i] -match 'txt') {
        Write-Host "Line $($i+1): $($lines[$i])"
    }
}
