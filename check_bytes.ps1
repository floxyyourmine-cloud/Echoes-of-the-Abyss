$files = Get-ChildItem -Path "js\*.js"
foreach ($f in $files) {
    $bytes = [System.IO.File]::ReadAllBytes($f.FullName)
    $txt = [System.Text.Encoding]::UTF8.GetString($bytes)
    # Check for character 0xC3 followed by 0xA2 or similar (typical UTF-8 decoded as ANSI)
    $hasC3 = $false
    for ($i = 0; $i -lt $bytes.Length - 1; $i++) {
        if ($bytes[$i] -eq 0xC3 -and ($bytes[$i+1] -eq 0xA2 -or $bytes[$i+1] -eq 0x82)) {
            $hasC3 = $true
            break
        }
    }
    Write-Host "File $($f.Name): hasMojiBytes=$hasC3"
}
