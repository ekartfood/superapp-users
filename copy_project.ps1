$source = "c:\Users\Zbook\Downloads\superapp---all-in-one-service-platform (1)"
$destUser = "c:\Users\Zbook\Downloads\superapp-user"
$destAdmin = "c:\Users\Zbook\Downloads\superapp-admin"

Write-Host "Creating destinations..."
New-Item -ItemType Directory -Force -Path $destUser | Out-Null
New-Item -ItemType Directory -Force -Path $destAdmin | Out-Null

Write-Host "Copying to User App..."
Get-ChildItem -Path $source | Where-Object { $_.Name -notin @('node_modules', '.git', 'dist') } | Copy-Item -Destination $destUser -Recurse -Force

Write-Host "Copying to Admin App..."
Get-ChildItem -Path $source | Where-Object { $_.Name -notin @('node_modules', '.git', 'dist') } | Copy-Item -Destination $destAdmin -Recurse -Force

Write-Host "Copy Complete!"
