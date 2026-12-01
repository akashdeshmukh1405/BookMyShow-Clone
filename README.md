# MovieBook - Movie Ticket Booking Full-Stack Application

MovieBook is a complete, production-grade movie ticket booking full-stack clone inspired by modern movie-booking platforms. The application allows users to discover movies, select locations, schedule shows, pick seats dynamically, and perform payments using a dual-mode payment gateway (supporting both Razorpay test credentials and a mock testing sandbox).

---

## 🏛 High-Level Architecture

The application adopts a clean, layered architecture ensuring a separation of concerns:

```
        Frontend (Vite / React.js SPA)
                     │
                     ▼ HTTP REST API (JSON)
        Spring Boot REST API (Port 8080)
        ├── Controller (Request mappings & validation)
        ├── Service (Business logic & transaction demarcation)
        ├── Repository (Spring Data JPA queries)
        ├── Security (JWT & Spring Security configuration)
        └── Exception Handling (Global Rest Controller Advice)
                     │
                     ▼ Hibernate / JPA (DDL Auto Update)
        PostgreSQL Database (Port 5432)
```

> [!IMPORTANT]
> The React frontend is completely isolated and never connects to the database directly. All database actions route through the Spring Boot REST API.

---

## 🛠 Technology Stack

### Backend
- **Core Platform**: Java 17+
- **Framework**: Spring Boot 3.2.5 (Spring Web, Spring Security, Spring Validation)
- **Persistence**: Spring Data JPA & Hibernate
- **Database Driver**: PostgreSQL Driver
- **Security**: JWT (io.jsonwebtoken) & BCrypt password encoding
- **Build Tool**: Apache Maven

### Database
- PostgreSQL
- H2 Database (Isolated in-memory profile for Unit/Integration Testing)

### Frontend
- **Platform**: React.js (Bootstrapped with Vite)
- **Routing**: React Router DOM (Declarative routing & Protected Routes)
- **API Client**: Axios (with global interceptors for automatic JWT header injection)
- **Layout & Styles**: CSS3 (Modern dark-mode cinema layout, responsive grids, printed receipt styles)

### Payment
- **Integration**: Razorpay SDK (Supports Live/Test key modes and automatic Offline Sandbox simulation)

---

## 📂 Database Structure & Entities

The application generates a highly relational PostgreSQL schema. All relations are mapped via JPA:

```mermaid
classDiagram
    class User {
        +Long id
        +String name
        +String email (Unique)
        +String password (BCrypt)
        +String phone
        +Role role (USER, ADMIN)
        +LocalDateTime createdAt
    }
    class City {
        +Long id
        +String name (Unique)
    }
    class Theatre {
        +Long id
        +String name
        +String address
        +City city
    }
    class Screen {
        +Long id
        +String name
        +Theatre theatre
    }
    class Seat {
        +Long id
        +String seatNumber (e.g. A1)
        +SeatType seatType (REGULAR, PREMIUM, RECLINER)
        +Double price
        +Screen screen
    }
    class Show {
        +Long id
        +Movie movie
        +Screen screen
        +LocalDate showDate
        +LocalTime startTime
        +LocalTime endTime
        +Double price
    }
    class Booking {
        +Long id
        +String bookingReference
        +User user
        +Show show
        +Double totalAmount
        +BookingStatus status (PENDING, CONFIRMED, CANCELLED)
        +LocalDateTime bookingDate
    }
    class BookingSeat {
        +Long id
        +Booking booking
        +Seat seat
        +Double price
    }
    class Payment {
        +Long id
        +Booking booking
        +String razorpayOrderId
        +String razorpayPaymentId
        +Double amount
        +PaymentStatus status (CREATED, SUCCESS, FAILED)
    }

    Theatre "many" --> "1" City
    Screen "many" --> "1" Theatre
    Seat "many" --> "1" Screen
    Show "many" --> "1" Movie
    Show "many" --> "1" Screen
    Booking "many" --> "1" User
    Booking "many" --> "1" Show
    BookingSeat "many" --> "1" Booking
    BookingSeat "many" --> "1" Seat
    Payment "1" --> "1" Booking
```

---

## 🔑 Environment Variables & Security

Copy the template from `.env.example` in the root folder to create your own configuration.

Create a `.env` file or export the variables in your system profile:

```bash
# PostgreSQL Credentials
DB_USERNAME=postgres
DB_PASSWORD=YOUR_DATABASE_PASSWORD

# Razorpay Test Credentials (Leave as placeholder to trigger offline Mock Sandbox Mode)
RAZORPAY_KEY_ID=YOUR_TEST_KEY_ID
RAZORPAY_KEY_SECRET=YOUR_TEST_KEY_SECRET

# JWT Signature Key
JWT_SECRET=5367566B59703373367639792F423F4528482B4D6251655468576D5A71347437
```

> [!WARNING]
> Never commit actual passwords or Razorpay secret keys to Git. The `.gitignore` at the project root is pre-configured to block pushing `.env` files.

---

## ⚙️ How to Setup and Run

### Step 1: PostgreSQL Setup
1. Open pgAdmin or any SQL Shell.
2. Create the database named `bookmyshow_clone`:
   ```sql
   CREATE DATABASE bookmyshow_clone;
   ```
3. Set your credentials in your environmental environment or temporary command exports.

### Step 2: Build & Start Backend
Open a terminal in the `backend/` directory:
```bash
# Set credentials (Windows PowerShell example)
$env:DB_USERNAME="your_postgres_username"
$env:DB_PASSWORD="your_postgres_password"

# Build project and run tests using H2 mock DB
mvn clean package

# Start Spring Boot
mvn spring-boot:run
```
The REST API will launch on port `8080`.

### Step 3: Start Frontend
Open a terminal in the `frontend/` directory:
```bash
# Install dependencies
npm install

# Start Vite developer server
npm run dev
```
The React frontend will launch on `http://localhost:5173`.

---

## 🎟️ Core Flows & Concurrency Safety

### 🔒 Pessimistic Lock Seat Concurrency
To ensure double booking is completely impossible under high traffic, the backend implements database transaction serialization:
1. When a user requests seats, a database transaction is initiated.
2. The service queries the `Show` record using a **Pessimistic Write Lock** (`FOR UPDATE` in PostgreSQL), blocking concurrent threads from reading/booking seats for the same show simultaneously.
3. It validates that the seat IDs are not present in active `booking_seats` mapping table.
4. If they are occupied, it immediately rolls back and throws `SeatAlreadyBookedException`.
5. If free, it registers a `PENDING` booking and inserts rows, then releases the lock.

---

## ⚡ Developer & Admin Features

### 👤 Quick Admin Signup
To simplify testing, the registration service includes an automatic rule:
- Any user registering with an email address containing the string **`admin`** (e.g. `admin@moviebook.com`, `myadmin@gmail.com`) is **automatically granted the ADMIN role**.
- Standard emails are signed up with the default **`USER`** role.

### 🏢 Admin Console Actions
Upon signing in as an Admin, click "Admin Dashboard" in the Navbar to:
1. View global counters (Sales, active users, movies, theatres).
2. Add/Edit/Delete movies with custom poster images and trailer paths.
3. Manage screens under theatres.
4. **Auto-seeding layout generator**: Bulk initialize screens with Regular, Premium, and Recliner rows with customized pricing grids in 1-click.
5. Create shows matching movie, screen, times, and dates.
6. Track live bookings and cancel tickets.
