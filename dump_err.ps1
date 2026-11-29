$c = Get-Content "$PSScriptRoot\test_out.txt" -Raw
Write-Host "Contains SCRIPT_ERROR: $($c.Contains('SCRIPT_ERROR'))"
if ($c.Contains('SCRIPT_ERROR')) {
    $idx = $c.IndexOf('SCRIPT_ERROR')
    Write-Host $c.Substring($idx, [Math]::Min(300, $c.Length - $idx))
}
