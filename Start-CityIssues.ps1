param([switch]$CreateTestAdmin)

$ErrorActionPreference = 'Stop'

$backend = Join-Path $PSScriptRoot 'city-issues-backend'
$jar = Join-Path $backend 'target/city-issues-backend-0.0.1-SNAPSHOT.jar'
if (-not (Test-Path -LiteralPath $jar)) {
    throw 'Nedostaje backend JAR. Prvo izgradi backend prema README-u.'
}

$backupDirectory = Join-Path $PSScriptRoot '.env.backups'
New-Item -ItemType Directory -Path $backupDirectory -Force | Out-Null
$backup = Join-Path $backupDirectory ("city_issues-{0}.dump" -f (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
$password = Read-Host 'Lozinka za PostgreSQL korisnika postgres' -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
$adminPasswordPointer = [IntPtr]::Zero

try {
    $env:PGPASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
    pg_dump -w -h 127.0.0.1 -p 5432 -U postgres -d city_issues -Fc -f $backup
    if ($LASTEXITCODE -ne 0) { throw 'Izrada sigurnosne kopije nije uspjela.' }
    pg_restore --list $backup | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Sigurnosna kopija nije čitljiva.' }
    Write-Host "Sigurnosna kopija je sačuvana u $backup"

    $env:CITY_ISSUES_DB_URL = 'jdbc:postgresql://127.0.0.1:5432/city_issues'
    $env:CITY_ISSUES_DB_USER = 'postgres'
    $env:CITY_ISSUES_DB_PASSWORD = $env:PGPASSWORD
    Remove-Item Env:PGPASSWORD
    $jwtBytes = New-Object byte[] 32
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($jwtBytes)
    $env:CITY_ISSUES_JWT_SECRET = [Convert]::ToBase64String($jwtBytes)
    if ($CreateTestAdmin) {
        $env:CITY_ISSUES_ADMIN_EMAIL = 'admin@example.test'
        $adminPassword = Read-Host 'Lozinka za testni nalog admin@example.test' -AsSecureString
        $adminPasswordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($adminPassword)
        $env:CITY_ISSUES_ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($adminPasswordPointer)
    }
    java -jar $jar --server.address=127.0.0.1 --server.port=8080 --debug=false
    if ($LASTEXITCODE -ne 0) { throw 'Backend se nije uspješno pokrenuo. Provjeri poruke iznad.' }
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
    Remove-Item Env:PGPASSWORD, Env:CITY_ISSUES_DB_PASSWORD -ErrorAction SilentlyContinue
    if ($CreateTestAdmin) {
        if ($adminPasswordPointer -ne [IntPtr]::Zero) {
            [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($adminPasswordPointer)
        }
        Remove-Item Env:CITY_ISSUES_ADMIN_EMAIL, Env:CITY_ISSUES_ADMIN_PASSWORD -ErrorAction SilentlyContinue
    }
}
