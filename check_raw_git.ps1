# Read raw bytes from git show 86a6ea0:js/dungeon.js with UTF-8
$p = Start-Process -FilePath "git" -ArgumentList @("show", "86a6ea0:js/dungeon.js") -RedirectStandardOutput "$PSScriptRoot\dungeon_orig_utf8.js" -PassThru -Wait
Write-Host "Git show exit code: $($p.ExitCode)"

# Check if original has any mojibake
$origText = [System.IO.File]::ReadAllText("$PSScriptRoot\dungeon_orig_utf8.js", [System.Text.Encoding]::UTF8)
Write-Host "Total chars in original: $($origText.Length)"
$hasMoji = $origText.Contains("Ã¢") -or $origText.Contains("Ã‚")
Write-Host "Original has mojibake: $hasMoji"

# Look for ▲ and — and · in original
Write-Host "Contains ▲: $($origText.Contains('▲'))"
Write-Host "Contains —: $($origText.Contains('—'))"
Write-Host "Contains ·: $($origText.Contains('·'))"
Write-Host "Contains 🔥: $($origText.Contains('🔥'))"
