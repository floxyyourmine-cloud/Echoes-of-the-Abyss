$utf8 = [System.Text.Encoding]::UTF8
$lines = [System.IO.File]::ReadAllLines("$PSScriptRoot\js\lobby.js", $utf8)
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match 'txt\(' -and ($lines[$i] -match 'Lobby' -or $lines[$i] -match 'Dungeon' -or $lines[$i] -match 'Hutan')) {
        Write-Host "lobby.js:$($i+1): $($lines[$i])"
    }
}
