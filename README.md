# WorkConnect

**Find trusted local workers – electricians, plumbers, masons, carpenters, painters and more – and book them in minutes.**

In many areas it is hard to find a reliable worker when something breaks at home, and skilled workers struggle to find customers. WorkConnect connects the two: workers create a profile with their skills, area and price; customers search by type of work and city, compare reviews and send a booking request.

The project has two parts in one folder: a React website in [`client/`](client) and a Java Spring Boot API in [`server/`](server).
The website can also run on its own with demo data saved in the browser, which is handy for a quick look.

---

## Features

### For customers
- Search workers by trade, city, area or everyday words ("fan not working", "tap leaking")
- Filter by availability, rating and price; sort by rating, price or experience
- Service panel with common problems – the chosen problem pre-fills the booking form
- Worker profiles with photos of past work, reviews, working days and languages
- Booking requests with date, time slot, address and up to 3 photos of the problem
- Call / WhatsApp buttons appear only after the worker accepts (privacy)
- Booking page with a progress timeline, final bill and the worker's notes
- Move a visit to another date or time slot, or cancel before work starts
- Pay after the job by UPI, card or cash (test mode), with a printable receipt
- Rate and review after paying
- Notifications panel in the header, recently viewed workers, price guide for common jobs, help page
- Save workers to a shortlist, share profiles

### For workers
- Dashboard with new requests, upcoming jobs, earnings and rating
- Accept / reject requests, start jobs, finish with a final bill and a note, available/busy switch
- Get notified when the customer pays
- Profile editor with live preview, profile photo, past-work photo uploads
- Profile strength meter showing what is missing

### For admins
- Platform stats and bookings-per-category chart
- Approve or reject new workers, manage categories, block users, view all bookings

### UI and experience
- Responsive, mobile-first design with an app-style tab bar on phones
- Real photos (Pexels), skeleton loaders, scroll reveals, rotating hero text, reviews ticker
- Accessible: keyboard friendly, visible focus, respects "reduce motion"

---

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 18, JavaScript, Redux Toolkit, React Router, Vite |
| Styling | CSS Modules with Less, Lucide icons |
| Testing | Vitest, Testing Library |
| Backend | Java 17+, Spring Boot 3, Spring Data JPA, BCrypt + JWT login |
| Database | MySQL 8 (or H2 for a quick start, no install) |

---

## Run it in VS Code

You need **Node.js 18+** and **Java 17+**. MySQL is optional.

1. Open the `workconnect` folder in VS Code and install the recommended extensions when asked
   (Extension Pack for Java, Spring Boot Tools).
2. Open a terminal and install the website packages once:
   ```bash
   cd client
   npm install
   ```
3. Open **Run and Debug** (Ctrl+Shift+D), choose one of these and press **F5**:

| Configuration | What it runs |
|---|---|
| Full app (H2 backend + frontend) | Java API with a built-in database + website. Nothing else to install. |
| Full app (MySQL backend + frontend) | Same, with MySQL. Set your MySQL password in `server/src/main/resources/application.properties` first. |
| Frontend (demo data, no backend) | Only the website, with demo data in the browser. |

The website opens at http://localhost:3000 and the API runs at http://localhost:8080.

### Without VS Code

```bash
# Terminal 1: the API (needs Maven)
cd server
mvn spring-boot:run -Dspring-boot.run.profiles=h2

# Terminal 2: the website
cd client
cp .env.example .env    # set VITE_USE_MOCK=false to use the API
npm install
npm run dev
```

`npm test` runs the website tests, `mvn test` runs the server tests.
More about the server: [server/README.md](server/README.md).

### Demo accounts

| Role | Phone | Password |
|---|---|---|
| Customer | 9111111111 | demo123 |
| Worker | 9800000001 | worker123 |
| Admin | 9000000000 | admin123 |

The login page also has one-click demo buttons. With the Java server, data is saved in the database; in demo mode it is saved in the browser.

---

## Project structure

```
workconnect/
├── client/                 React frontend (complete)
│   └── src/
│       ├── actions/        Redux thunks
│       ├── App/            Layout, routes, global styles
│       ├── components/     Reusable UI components
│       ├── constants/      Routes, roles, options, photos
│       ├── reducers/       Redux reducers
│       ├── states/         Initial states
│       ├── store/          Redux store
│       ├── utils/api/      http/ (Java server) and mock/ (demo data), same functions
│       └── views/          Pages
├── server/                 Spring Boot API
│   └── src/main/java/com/workconnect/
│       ├── controller/     URLs
│       ├── service/        Rules (booking flow, payments, search ...)
│       ├── repository/     Database access
│       ├── entity/         Tables
│       ├── dto/            JSON shapes
│       ├── security/       Login tokens
│       └── config/         Settings
└── .vscode/                Run configurations
```

All data access goes through `client/src/utils/api`. `VITE_USE_MOCK` in `client/.env` picks the Java server or the demo data; pages, actions and reducers don't change.

---

## Roadmap

- [x] Website with demo data
- [x] Java API: login, workers, search, bookings, reviews, notifications, admin, uploads
- [x] Payments in test mode, receipts, final bill, rescheduling
- [ ] Real payment gateway (Razorpay)
- [ ] Photo storage in the cloud instead of the server's disk
- [ ] Deploy

---

## Credits

Photos from [Pexels](https://www.pexels.com/license/) (free to use). Icons from [Lucide](https://lucide.dev).
