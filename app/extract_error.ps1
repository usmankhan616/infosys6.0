$lines = Get-Content 'fresh_log.txt' -Encoding UTF8
$output = @()
for ($i = 0; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    if ($line -match 'Exception|ERROR|Caused by|IllegalArg|error:|WARN') {
        $start = [Math]::Max(0, $i - 2)
        $end = [Math]::Min($lines.Length - 1, $i + 5)
        for ($j = $start; $j -le $end; $j++) {
            $output += $lines[$j]
        }
        $output += "---"
    }
}
$output | Out-File -Encoding UTF8 'error_extract.txt'
Write-Host "Done. Lines extracted: $($output.Length)"
