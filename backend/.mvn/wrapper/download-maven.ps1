# Downloads Maven from distributionUrl and extracts to project .mvn-cache (or $env:USERPROFILE\.m2\wrapper\dists)
# Usage: .\download-maven.ps1 [distributionUrl]
# Script location: .mvn\wrapper\download-maven.ps1 -> project root = ..\..

$ErrorActionPreference = 'Stop'
$url = $args[0]
if (-not $url) {
  $url = 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip'
}
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Resolve-Path (Join-Path $scriptDir '..\..')
$base = Join-Path $projectRoot '.mvn-cache'
$zipPath = Join-Path $env:TEMP 'maven-wrapper.zip'
New-Item -ItemType Directory -Force -Path $base | Out-Null

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Write-Host 'Downloading Maven ...'
(New-Object Net.WebClient).DownloadFile($url, $zipPath)
Write-Host 'Extracting Maven ...'
Expand-Archive -Path $zipPath -DestinationPath $base -Force
Remove-Item $zipPath -Force -ErrorAction SilentlyContinue
$extracted = Get-ChildItem $base -Directory | Select-Object -First 1
Write-Host "Maven ready at $($extracted.FullName)"
Write-Output $extracted.FullName
