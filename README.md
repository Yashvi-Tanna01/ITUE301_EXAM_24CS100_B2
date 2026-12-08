# MediSlot Clinic Appointment Booking System

## Backend Run Steps
```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, and PORT in .env
node seed.js
npm start
```

## Frontend Run Steps
```bash
cd frontend
npm install
npm run dev
```

## MongoDB Setup Steps
1. Use a local MongoDB instance (`mongodb://127.0.0.1:27017/medislot`) or a MongoDB Atlas cluster URI.
2. Put the connection string into `backend/.env` as `MONGO_URI`.
3. Run `node seed.js` inside `backend` to populate the 3 doctors and 1 doctor login account.

## Doctor Login Credentials (from `seed.js`)
- **Email:** `doctor@medislot.com`
- **Password:** `doctor123`

## 1. Richardson Maturity Model
**Level 2** — The API exposes distinct resource URIs (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not include HATEOAS hypermedia links.

## 2. Bundle Size Table
| Build | Main JS bundle (kB) | Separate DoctorPanel chunk |
|---|---|---|
| Before lazy loading | 179.23 kB (gzip: 57.62 kB) | none |
| After lazy loading | 180.16 kB (gzip: 58.12 kB) | `DoctorPanel-DqcXAgFC.js` (0.31 kB) |

## 3. Cache Timing Table
| Request # | X-Cache | Time (ms) |
|---|---|---|
| 1 | MISS | ___ |
| 2 | MISS | ___ |
| 3 | MISS | ___ |
| Average (MISS) | MISS | ___ |
| 1 | HIT | ___ |
| 2 | HIT | ___ |
| 3 | HIT | ___ |
| Average (HIT) | HIT | ___ |

Interpretation: ___

## 4. Scaling Analysis (3 Instances Behind a Load Balancer)
With 3 instances behind a load balancer, `node-cache` is per-process, so a `PATCH /doctors/:id` on one instance only invalidates its own cache and leaves stale data on the other two (replace with a shared Redis cache). The in-process `EventEmitter` only delivers events inside the same Node process and loses pending reminders if an instance crashes (replace with a durable message queue such as RabbitMQ or BullMQ). The `findOne`-then-`save` slot-clash check has a race condition where two instances can both book the same slot concurrently (add a unique partial index on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status !== 'cancelled'`, or use an atomic write/transaction). Overall, stateless service design requires keeping zero mutable state in process memory—JWT authentication is already stateless, while shared cache, booking locks, and event queues belong in Redis, MongoDB, and a message broker.
