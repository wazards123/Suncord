# Creates the public GitHub repo "Suncord" on your account, pushes the code and publishes a release with the downloads.
# Run from the Suncord folder after: gh auth login --web
$ErrorActionPreference = "Stop"
$env:PATH = "$env:ProgramFiles\GitHub CLI;$((Resolve-Path '..\..\MinGit\cmd').Path);$env:PATH"

$user = gh api user --jq .login
Write-Host "GitHub user: $user"

# README links point at your account
(Get-Content README.md -Raw).Replace("TUO-UTENTE", $user) | Set-Content README.md -Encoding utf8 -NoNewline

# The clone still points at Endcord: keep it as "upstream", push to your own repo
if ((git remote) -contains "origin") { git remote rename origin upstream }
git add -A
git commit -m "Suncord: rename, sun logo, warm UI, new themes and plugins" | Out-Null
gh repo create "$user/Suncord" --public --description "Your Discord, in the sun. A warm client mod with 480+ plugins." --source . --remote origin --push

# Build the downloads and attach them to a release
npx -y pnpm@11.9.0 install --frozen-lockfile
npx -y pnpm@11.9.0 build
npx -y pnpm@11.9.0 buildWeb
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\buildInstaller.ps1
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
$assets = @("dist\Installer\SuncordInstaller.exe", "dist\Installer\SuncordInstaller.zip")
if (Test-Path dist\chromium-unpacked) {
    Compress-Archive -Path dist\chromium-unpacked\* -DestinationPath dist\SuncordWeb.zip -Force
    $assets += "dist\SuncordWeb.zip"
}
gh release create "v$version" @assets --repo "$user/Suncord" --title "Suncord v$version" --notes "First Suncord release. Download SuncordInstaller.exe for Windows, or SuncordWeb.zip for the browser."
Write-Host "Done: https://github.com/$user/Suncord"
