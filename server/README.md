# WorkConnect server (Java + Spring Boot)

The REST API for the React app in `../client`. Plain Spring Boot, written to be easy to read:
normal classes with written-out getters and setters, one job per class, comments where a rule lives.

## What you need

- **Java 17 or newer** (`java -version`)
- **VS Code** with the *Extension Pack for Java* (VS Code offers to install it when you open the project), **or** Maven 3.9+ on the command line
- **MySQL 8** — optional. Without it, use the built-in H2 database (see below)

## Run it

### Option A: VS Code (easiest)

1. Open the `workconnect` folder (the one with `client` and `server`) in VS Code.
2. Install the recommended extensions when asked. Wait until the status bar says Java is ready (first time it downloads the libraries, a few minutes).
3. Open **Run and Debug** (Ctrl+Shift+D), pick **Full app (H2 backend + frontend)** and press **F5**.
   The server starts on http://localhost:8080 and the website on http://localhost:3000.

### Option B: command line

```bash
cd server
mvn spring-boot:run -Dspring-boot.run.profiles=h2   # no MySQL needed
# or, with MySQL running:
mvn spring-boot:run
```

Then start the website against this server:

```bash
cd client
cp .env.example .env        # and set VITE_USE_MOCK=false
npm run dev
```

Check the server is up: http://localhost:8080/api/public/health

## Databases

| Profile | Database | Setup |
|---|---|---|
| `h2` | H2 file database in `server/data/` | Nothing. Good for trying the app. |
| default | MySQL `workconnect` | Edit username/password in `src/main/resources/application.properties`. The database is created on first start. |

Tables are created from the entity classes (`spring.jpa.hibernate.ddl-auto=update`).
On the first start with an empty database, `DataSeeder` adds the same demo data as the website's demo mode.

### Demo logins

| Role | Phone | Password |
|---|---|---|
| Customer | 9111111111 | demo123 |
| Worker | 9800000001 | worker123 |
| Admin | 9000000000 | admin123 |

Priya (customer) has a completed painting job that is not paid yet, so you can try the payment flow right away.

## How the code is organised

```
com.workconnect
├── WorkconnectApplication   starts the app
├── config/                  settings (AppProperties), CORS + /uploads, password hashing
├── security/                JwtService (create/check login tokens), AuthFilter (reads the token)
├── entity/                  database tables (User, WorkerProfile, Booking, Payment ...) and enums
├── repository/              database access (Spring writes the SQL from method names)
├── dto/                     JSON shapes sent to / received from the React app
├── service/                 all the rules: who may do what, what changes when
├── controller/              URLs only; each method calls one service method
└── exception/               ApiException + one place that turns errors into {"message": "..."}
```

A request goes: **Controller → Service → Repository → database**, and the answer comes back as a DTO.

### Login

`POST /api/auth/login` returns a token. The React app sends it with every request as
`Authorization: Bearer <token>`. `AuthFilter` checks it and stores the user id on the request;
services call `authService.getCurrentUser(request)` or `authService.requireRole(request, Role.WORKER)`.
Passwords are stored as BCrypt hashes.

### Payments (test mode)

`POST /api/payments` works only for a **completed, unpaid** booking of the logged-in customer.
UPI IDs are checked for the right format; for cards the browser checks the number and sends
**only the last 4 digits and the brand**. A transaction id like `WC261201104718543` is created,
the booking becomes paid, the worker's earnings go up and the worker is notified.
No real money moves. To take real payments, plug a gateway (Razorpay, Stripe) into `PaymentService`.

## API

| Method | URL | Who |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | anyone |
| GET | /api/categories | anyone |
| POST, DELETE | /api/categories, /api/categories/{id} | admin |
| GET | /api/workers?category=&city=&q=&minRating=&maxPrice=&availableOnly=&sort= | anyone |
| GET | /api/workers/{id} | anyone |
| GET, PUT | /api/workers/me | worker |
| PATCH | /api/workers/me/availability | worker |
| POST, DELETE | /api/workers/me/portfolio, /api/workers/me/portfolio/{photoId} | worker |
| POST | /api/bookings | customer |
| GET | /api/bookings/me, /api/bookings/{id} | logged in |
| PATCH | /api/bookings/{id}/status  `{status, note, finalAmount}` | customer / worker / admin (rules in `BookingStatus`) |
| PATCH | /api/bookings/{id}/schedule `{scheduledDate, timeSlot}` | customer / worker |
| POST | /api/reviews | customer |
| POST | /api/payments `{bookingId, method, upiId, cardLast4, cardBrand}` | customer |
| GET, PATCH | /api/notifications, /api/notifications/read-all | logged in |
| GET, PATCH, PUT, DELETE | /api/account, /api/account/avatar, /api/account/password | logged in |
| GET, POST | /api/account/saved-workers, /api/account/saved-workers/{id}/toggle | logged in |
| GET, PATCH | /api/admin/dashboard, /api/admin/workers/{id}/verification, /api/admin/users/{id}/block | admin |
| GET | /api/public/recent-bookings, /api/public/recent-reviews, /api/public/health | anyone |

Errors always come back as `{"message": "..."}` with a matching HTTP status (400, 401, 403, 404, 409).

## Tests

```bash
mvn test
```
