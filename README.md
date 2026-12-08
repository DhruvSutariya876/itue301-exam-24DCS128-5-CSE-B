# SwiftParcel Courier Booking & Tracking System

SwiftParcel is a React/Vite parcel-booking client and an Express/Mongoose REST API. The frontend and backend run in separate terminals.

## Requirements

- Node.js 18 or later
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## MongoDB and environment setup

1. Start the MongoDB service. On Windows, if MongoDB Community Server was installed as a service, check it in PowerShell with `Get-Service MongoDB`; if stopped, start PowerShell as Administrator and run `Start-Service MongoDB`. For Atlas, use the connection string from the Atlas deployment instead.
2. From the project root, copy the example environment files:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   Copy-Item frontend\.env.example frontend\.env
   ```

3. Edit `backend\.env`. Set `MONGO_URI` to your running MongoDB URI (the example is `mongodb://127.0.0.1:27017/swiftparcel`) and replace `JWT_SECRET` with a random value. Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Keep `.env` files private and do not commit them.
4. `frontend\.env` defaults to `VITE_API_URL=http://localhost:4000/api/v1`; change it only if the API runs at a different address.

## Install and run

In the first PowerShell terminal:

```powershell
cd backend
npm install
npm run seed
npm run dev
```

The seed command creates three hubs, including one that is not operational. Keep this terminal open; the API listens on `http://localhost:4000`.

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). To register a customer, send `POST http://localhost:4000/api/v1/auth/register` with name, email, and a password of at least eight characters. Public registration always assigns the customer role. Create an agent directly in MongoDB with a bcrypt-hashed password and `role: "agent"`.

## REST API

All routes are prefixed with `/api/v1`.

| Method | Path | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/hubs` | Public |
| PATCH | `/hubs/:id` | Agent |
| POST | `/parcels` | Customer |
| GET | `/parcels/my` | Customer |
| PATCH | `/parcels/:id/cancel` | Owner |
| PATCH | `/parcels/:id/status` | Agent |

### Richardson Maturity Model

Level 2: resource-oriented URLs, standard HTTP verbs, and HTTP status codes represent the API actions and outcomes.

It does not reach Level 3 because responses do not provide hypermedia links or actions.

### Example error mapping

A repeated registration with the same email returns **409 Conflict** for MongoDB duplicate-key error `11000`; the response contains a safe message and does not expose the database error.

## Task 2: lazy-load build and network evidence

`AgentPanel` is imported with `React.lazy` and is a separate Vite chunk. The before-lazy baseline was built with a static import; the after-lazy result was built from the final source.

| Build | Main JavaScript | Gzip | AgentPanel chunk |
|---|---:|---:|---:|
| Before lazy loading (static import) | 193.46 kB | 63.27 kB | Included in main bundle |
| After lazy loading (`React.lazy`) | 194.21 kB | 63.69 kB | 0.52 kB (0.30 kB gzip) |

Run `npm run build` in `frontend` to reproduce the after-lazy row. For the screenshots, capture the terminal output, then stop the Vite dev server and serve the production build with `npm run preview -- --host 127.0.0.1 --port 5173` from `frontend`. Open DevTools **Network**, select **Slow 3G**, clear the request list on the sign-in page, and sign in as an agent. The sign-in redirects to `/agent`; capture the `AgentPanel-*.js` request that appears then. The development server serves source modules, so use the production preview to show the emitted chunk.

## Task 5: caching and asynchronous work

`GET /api/v1/hubs` caches its response in process memory for 60 seconds. `X-Cache: MISS` means MongoDB was queried; `X-Cache: HIT` means the cached response was used. Updating a hub as an agent invalidates the cache key.

The following local HTTP round-trip times were measured against the running API using PowerShell `Invoke-WebRequest` (milliseconds). The hub was restored to its original operational state after sampling. Repeat in Postman to capture the requested Postman-specific evidence; timings vary by machine and tool.

| Sample | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 81.41 | 20.23 |
| 2 | 19.00 | 19.80 |
| 3 | 21.66 | 22.22 |
| Average | 40.69 | 20.75 |

In this local sample, cache hits averaged about 49% less round-trip time than misses; the first uncached request was slower, while later measurements were close and illustrate normal local timing variation.

After a parcel is saved, the API emits `parcel-booked`; the SMS listener waits two seconds without delaying the 201 response. To capture evidence, watch the API terminal while booking a parcel. It should show `[NOTIFY] start`, then the completed `POST /api/v1/parcels` request log with status `201`, and then `[NOTIFY] done`.

### Three-instance scaling analysis

With three instances, `node-cache` is process-local, so each instance may serve different cached hub data and invalidation on one instance will not clear the others.
Replace it with a shared cache such as Redis so all instances use the same values and invalidations.
The in-process EventEmitter only runs listeners on the instance that received the booking, and its work can be lost if that process exits.
Replace it with a durable shared broker or queue such as RabbitMQ or a managed queue.
This keeps API instances stateless and lets background workers process notifications independently of the instance that served the request.
