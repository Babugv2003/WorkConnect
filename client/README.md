# WorkConnect – Website

Find trusted local workers (electricians, plumbers, masons...) and book them.
React + JavaScript + Redux + CSS Modules (Less).

It talks to the Java server in `../server`, or runs on its own with demo data saved in the browser.

## Run it

```bash
npm install
npm run dev        # opens http://localhost:3000
npm test           # runs unit tests
npm run build      # production build in /dist
```

### Demo data or Java server?

Copy `.env.example` to `.env`:

| `VITE_USE_MOCK` | Data comes from |
|---|---|
| `true` (default) | `src/utils/api/mock` – a fake server that saves to localStorage. No backend needed. |
| `false` | The Java server on port 8080. In development, `vite.config.js` forwards `/api` and `/uploads` to it. |

In VS Code you don't need the `.env` file: the run configurations in `.vscode/launch.json` set it for you.

## Demo accounts (phone / password)

| Role     | Phone      | Password  |
|----------|------------|-----------|
| Customer | 9111111111 | demo123   |
| Worker   | 9800000001 | worker123 |
| Admin    | 9000000000 | admin123  |

The login page also has one-click demo buttons.
In demo mode your changes are saved in the browser. To start fresh, run this in the browser console and refresh:
`localStorage.removeItem('workconnect_mock_db_v2')`

## Booking flow

1. Customer sends a request (date, time slot, address, up to 3 photos).
2. Worker accepts (phone numbers become visible to both) or turns it down.
3. Worker starts the job, then finishes it with the **final bill** and an optional note.
4. Customer **pays** by UPI, card or cash and gets a receipt (print or save as PDF).
5. Customer rates the worker.

Every booking has its own page (`/bookings/:id`) with a timeline of these steps.
Until the work starts, either side can move the visit to another date or time.

### Payments are in test mode

No money is charged. The card form checks the number (Luhn check), expiry and CVV in the browser
(`src/utils/payment.js`) and sends **only the last 4 digits and the brand**. Test card: `4111 1111 1111 1111`.

## Photos

Stock photos come from [Pexels](https://www.pexels.com/license/) (free to use) and load from the Pexels CDN.
All photo IDs are in `src/constants/photos.js`. If a photo cannot load, a coloured panel with the trade's icon is shown.

Uploads (profile photo, past work, photos of the problem) are shrunk in the browser first (`src/utils/image.js`).
With the Java server they are saved in `server/uploads/`; in demo mode they go to localStorage (about 5 MB in total).

## Folder structure

```
src/
├── actions/        Redux thunks: call the API, then dispatch results
├── App/            App.js (layout + routes), global.less (colours, fonts, print styles)
├── components/     Reusable UI pieces, one folder each (X.js + X.module.less)
│   └── hoc/        withRole – protects pages by role
├── constants/      Routes, roles, action types, booking rules, options, price guide
├── reducers/       Redux reducers (one per feature)
├── states/         Initial state for each reducer
├── store/          Redux store setup
├── utils/
│   ├── api/        index.js = the ONLY place actions get data from
│   │   ├── http/   Calls to the Java server (fetch + token)
│   │   └── mock/   Fake server for demo mode
│   ├── hooks/      useInView, useTypingText, motion
│   ├── format.js   Price, date, initials helpers
│   ├── image.js    Shrink photos before upload
│   ├── payment.js  Card and UPI checks
│   ├── recentlyViewed.js
│   ├── storage.js  localStorage helpers
│   └── validators.js  Form validation
├── views/          One folder per page
└── index.js        Entry point
```

## How data flows

```
Page (view)  --dispatch-->  Action  --calls-->  utils/api  -->  http/ (Java)  or  mock/ (demo)
     ^                        |
     |                     dispatch
     +---- useSelector ---- Reducer (state)
```

`http/` and `mock/` export the same functions with the same inputs and results
(`login`, `searchWorkers`, `createBooking`, `payBooking` ...), so pages never know which one is used.
