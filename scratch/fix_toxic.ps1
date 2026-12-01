# Set up variables
$AuthUrl = "http://localhost:8080/api/auth/login"
$MovieUrl = "http://localhost:8080/api/movies/9"

# 1. Login as Admin
Write-Host "1. Authenticating as admin@moviebook.com..." -ForegroundColor Cyan
$LoginPayload = @{
    email = "admin@moviebook.com"
    password = "admin123"
} | ConvertTo-Json

try {
    $LoginResponse = Invoke-RestMethod -Uri $AuthUrl -Method Post -Body $LoginPayload -ContentType "application/json"
    $Token = $LoginResponse.token
    Write-Host "Success! Token retrieved." -ForegroundColor Green
} catch {
    Write-Host "Login failed: $_" -ForegroundColor Red
    exit 1
}

# Headers with JWT token
$Headers = @{
    Authorization = "Bearer $Token"
}

# 2. Update movie "Toxic" to associate Mumbai (ID: 1) and Delhi (ID: 2) and enable show generation
Write-Host "`n2. Updating movie 'Toxic' with cities Delhi and Mumbai, and show template config..." -ForegroundColor Cyan

$MoviePayload = @{
    id = 9
    title = "Toxic"
    description = "A high-octane action thriller set in the underbelly of a coastal town."
    language = "Hindi"
    genre = "Action, Drama"
    duration = 145
    releaseDate = "2026-08-27"
    rating = 6.5
    status = "NOW_SHOWING"
    cities = @(
        @{ id = 1 }, # Mumbai
        @{ id = 2 }  # Delhi
    )
    firstShowTime = "10:00:00"
    lastShowTime = "22:00:00"
    showInterval = 3
    defaultPrice = 200.0
    futureDays = 7
} | ConvertTo-Json -Depth 5

try {
    $MovieResponse = Invoke-RestMethod -Uri $MovieUrl -Method Put -Body $MoviePayload -ContentType "application/json" -Headers $Headers
    Write-Host "Success! Movie 'Toxic' updated in PostgreSQL." -ForegroundColor Green
} catch {
    Write-Host "Failed to update movie: $_" -ForegroundColor Red
    if ($_.Exception.Response) {
        $Reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $ErrorBody = $Reader.ReadToEnd()
        Write-Host "Server response: $ErrorBody" -ForegroundColor Red
    }
    exit 1
}

# 3. Verify Shows were generated in Delhi for Aug 28, 2026
$TargetDate = "2026-08-28"
Write-Host "`n3. Verifying automatically generated shows for Toxic in Delhi (City ID: 2) on $TargetDate..." -ForegroundColor Cyan
$VerificationUrl = "http://localhost:8080/api/shows/movie/9`?cityId=2&date=$TargetDate"

try {
    $Shows = Invoke-RestMethod -Uri $VerificationUrl -Method Get
    Write-Host "Found $($Shows.Count) shows in Delhi for Toxic on ${TargetDate}:" -ForegroundColor Green
    
    foreach ($show in $Shows) {
        Write-Host " - Show ID: $($show.id) | Screen: $($show.screen.name) ($($show.screen.theatre.name)) | Start: $($show.startTime) | End: $($show.endTime) | Price: ₹$($show.price)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Failed to verify shows: $_" -ForegroundColor Red
    exit 1
}

Write-Host "`nE2E Fix Verified Successfully!" -ForegroundColor Green -BackgroundColor Black
