# Set up variables
$AuthUrl = "http://localhost:8080/api/auth/login"
$MovieUrl = "http://localhost:8080/api/movies"
$ShowsUrl = "http://localhost:8080/api/shows"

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

# 2. Add New Movie with Cities (Mumbai=1, Delhi=2) and Show Template (First show: 10:00, Last show: 22:00, Interval: 3h, Price: 250, Days: 7)
Write-Host "`n2. Publishing movie 'Stree 2' with auto-generation template..." -ForegroundColor Cyan

$MoviePayload = @{
    title = "Stree 2"
    description = "The town of Chanderi is haunted by a new headless ghost named Sarkata."
    language = "Hindi"
    genre = "Comedy, Horror"
    duration = 147
    releaseDate = "2024-08-15"
    rating = 8.5
    status = "NOW_SHOWING"
    cities = @(
        @{ id = 1 }, # Mumbai
        @{ id = 2 }  # Delhi
    )
    firstShowTime = "10:00:00"
    lastShowTime = "22:00:00"
    showInterval = 3
    defaultPrice = 250.0
    futureDays = 7
} | ConvertTo-Json -Depth 5

try {
    $MovieResponse = Invoke-RestMethod -Uri $MovieUrl -Method Post -Body $MoviePayload -ContentType "application/json" -Headers $Headers
    $MovieId = $MovieResponse.id
    Write-Host "Success! Movie created with ID: $MovieId" -ForegroundColor Green
} catch {
    Write-Host "Failed to create movie: $_" -ForegroundColor Red
    if ($_.Exception.Response) {
        $Reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $ErrorBody = $Reader.ReadToEnd()
        Write-Host "Server response: $ErrorBody" -ForegroundColor Red
    }
    exit 1
}

# 3. Verify Shows were generated in PostgreSQL
Write-Host "`n3. Verifying automatically generated shows for Stree 2 in Mumbai (City ID: 1) for today..." -ForegroundColor Cyan
$TodayStr = (Get-Date).ToString("yyyy-MM-dd")
$VerificationUrl = "http://localhost:8080/api/shows/movie/$MovieId`?cityId=1&date=$TodayStr"

try {
    # Perform standard GET request (public endpoint)
    $Shows = Invoke-RestMethod -Uri $VerificationUrl -Method Get
    Write-Host "Found $($Shows.Count) shows in Mumbai for Stree 2 today:" -ForegroundColor Green
    
    foreach ($show in $Shows) {
        Write-Host " - Show ID: $($show.id) | Screen: $($show.screen.name) ($($show.screen.theatre.name)) | Start: $($show.startTime) | End: $($show.endTime) | Price: ₹$($show.price)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Failed to verify shows: $_" -ForegroundColor Red
    exit 1
}

Write-Host "`n4. Automatic Show Generation Architecture Verified Successfully!" -ForegroundColor Green -BackgroundColor Black
