$utf8 = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("$PSScriptRoot\dungeon_orig_utf8.js", $utf8)
Write-Host "Total lines in original: $($lines.Length)"

for ($i = 0; $i -lt $lines.Length; $i++) {
    $l = $lines[$i]
    if ($l -match '===.*HUTAN BISIKAN' -or $l -match '===.*LORONG DUNGEON' -or $l -match '===.*DESA LEMBAH LENTERA' -or $l -match '===.*UPGRADE DESA' -or $l -match 'const AREAS = WORLD\.AREAS' -or $l -match 'const WORLD = window\.WORLD' -or $l -match 'Gerbang timur hutan -> desa') {
        Write-Host "Line $($i + 1): $l"
    }
}
