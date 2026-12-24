# FoodBridge AI — React Frontend & API Integration

FoodBridge AI is a responsive React.js + Vite + Tailwind CSS application connecting food donors, restaurants, grocers, NGOs, charities, and community shelters to reduce food waste.

## Connecting to Your Existing Backend

The frontend Axios client reads its base URL from `VITE_API_BASE_URL` (defaulting to `/api` in same-origin preview mode).

To connect directly to your external Node.js + Express + MongoDB backend:

1. Copy `.env.example` to `.env`.
2. Set:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```
3. Ensure your backend enables CORS with `credentials: true` for the frontend origin (required for HttpOnly refresh token cookies).

## Built-in API-Compatible Server (`server.ts`)

Because no existing backend folder was present inside this workspace, this repository includes an API-compatible Express server (`server.ts`) implementing every route specified in the project brief:

- **Public**: `GET /api/public/stats`, `GET /api/public/reviews`, `POST /api/contact`, `GET /api/donations`, `GET /api/donations/:id`
- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh-token`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/change-password`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`
- **Upload**: `POST /api/upload/image` (`multipart/form-data`, field name `image`)
- **Donor**: `GET /api/donor/dashboard`, `GET /api/donor/donations`, `POST /api/donor/donations`, `PUT /api/donor/donations/:id`, `DELETE /api/donor/donations/:id`
- **Requests**: `GET /api/requests`, `PUT /api/requests/:id/accept`, `PUT /api/requests/:id/reject`, `PUT /api/requests/:id/complete`
- **Receiver**: `GET /api/receiver/dashboard`, `GET /api/receiver/donations`, `POST /api/receiver/requests`, `GET /api/receiver/requests`, `PUT /api/receiver/requests/:id/cancel`
- **Reviews & Notifications**: `POST /api/reviews`, `GET /api/notifications`, `PUT /api/notifications/:id/read`
- **Admin**: `GET /api/admin/dashboard`, `GET /api/admin/users`, `PUT /api/admin/users/:id/block`, `PUT /api/admin/users/:id/unblock`, `GET /api/admin/donations`, `GET /api/admin/requests`, `GET /api/admin/analytics`
- **AI (Gemini server-side)**: `POST /api/ai/recommendations`, `POST /api/ai/chat`

Data in preview mode persists to `.data/foodbridge-db.json` and uploaded images save to `.data/uploads/`.

## Starter Preview Accounts

When `.data/foodbridge-db.json` is initialized on first run, the following accounts are available for testing each dashboard role:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@foodbridge.ai` | `Admin@123` |
| Donor | `donor@greenharvest.org` | `Donor@123` |
| Receiver | `ngo@hopekitchen.org` | `Receiver@123` |

## Commands

```bash
npm install
npm run dev     # Starts server.ts with Vite middleware on port 3000
npm run build   # Builds production frontend into dist/
npm run lint    # Runs TypeScript check
```
