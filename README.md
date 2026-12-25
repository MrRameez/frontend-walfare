# FoodBridge AI — Frontend

React + Vite frontend for the FoodBridge AI food donation and redistribution platform.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Setup (Windows CMD)
```cmd
npm install
copy .env.example .env
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Backend connection
Set the backend API base URL in `.env`:
```env
VITE_API_BASE_URL=https://walfare-backend.vercel.app/api
```
For local backend development, use:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

The backend must allow the frontend origin through CORS and allow credentials because authentication uses refresh-token cookies.

## Production build
```cmd
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Notes
- Do not commit `.env` or expose private API keys.
- The frontend uses the existing FoodBridge backend; this folder does not contain a separate backend server.
