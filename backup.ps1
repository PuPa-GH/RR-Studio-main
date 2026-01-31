# Backup Script for Radiology Reporting Studio
# Creates a timestamped backup of db.json

$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$backupDir = "c:\Users\pupat\OneDrive\Desktop\DB-Backups"
$sourceFile = "server\db.json"
$backupFile = "$backupDir\db-$timestamp.json"

# Create backup directory if it doesn't exist
if (-not (Test-Path -Path $backupDir)) {
    New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
}

# Copy db.json to backup location
if (Test-Path -Path $sourceFile) {
    Copy-Item $sourceFile $backupFile
    
    # Display confirmation
    Write-Host "Backup created successfully!" -ForegroundColor Green
    Write-Host "Location: $backupFile" -ForegroundColor Cyan
    
    # Show last 5 backups
    Write-Host "Recent backups:" -ForegroundColor Yellow
    Get-ChildItem $backupDir -Filter "db-*.json" | 
    Sort-Object LastWriteTime -Descending | 
    Select-Object -First 5 | 
    Format-Table Name, Length, LastWriteTime -AutoSize
}
else {
    Write-Host "Source file not found: $sourceFile" -ForegroundColor Red
}
