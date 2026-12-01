<div align="center">

# BREWLY

### Discover. Explore. Sip.

A full-stack, location-based cafe discovery platform combining real-time cafe discovery, interactive Leaflet mapping, community reviews, favourites, and personalised preferences in a refined light/dark interface.

**Full-Stack Web Application**

<br/>

![Development Status](https://img.shields.io/badge/Status-Integrated%20Full--Stack-16A34A?style=flat-square)
![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite%208-61DAFB?style=flat-square&logo=react&logoColor=black)
![Backend](https://img.shields.io/badge/Backend-Express%205%20%2B%20Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Database](https://img.shields.io/badge/Database-MongoDB%20%2B%20Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Maps](https://img.shields.io/badge/Maps-Leaflet%20%2B%20OpenStreetMap-199900?style=flat-square&logo=leaflet&logoColor=white)

</div>

---

## Overview

BREWLY helps coffee lovers find and explore cafes seamlessly without jumping across fragmented apps. It integrates **Google Places API (New)** on the backend with response caching and quota-resilient nearby fallback, **Leaflet + OpenStreetMap** interactive map visualisation on the frontend, and **MongoDB** persistence for user accounts, preferences, reviews, favourites, and recently viewed cafes.

---

## Implemented Features

| Module | Capabilities |
|---|---|
| **Home (`/`)** | Parallax hero with search bar, quick discovery shortcuts (`Nearby`, `Top Rated`, `Trending`, `New Cafes`), and live featured cafes grid |
| **Explore Cafes (`/explore`)** | Search by cafe name or locality, preset areas + GPS `Near Me`, filters (**Rating**, **Open Now**, **Distance**, **Cuisine**), sorting, **List** grid, and dedicated **Map** view |
| **Interactive Map** | Leaflet map with OpenStreetMap tiles, dark-mode tile filter, custom BREWLY crest pins, fit-bounds & smooth selection panning, and a bottom-left selected cafe preview card |
| **Cafe Details (`/cafe/:placeId`)** | Multi-photo gallery & directional lightbox, overview, Google Maps directions link, reviews tab with full CRUD for authenticated users, and visit tracking |
| **Authentication (`/login`, `/signup`)** | JWT registration and login with bcrypt password hashing, password strength feedback, and protected routes |
| **Favourites (`/favourites`)** | Save and remove favourite cafe `placeId` references persisted per user in MongoDB |
| **Profile (`/profile`)** | Edit display name, toggle coffee/ambience preferences, inspect activity stats, and view/clear **Recently Viewed** history |
| **About (`/about`)** | Platform overview and architecture highlights |
| **Theme & Motion** | Persistent Light/Dark mode toggle, responsive mobile navigation, and reduced-motion-aware animations powered by `motion` |
| **Outlet Photography** | Strict `placeId`-keyed manual image registry (`frontend/src/config/cafeImageMap.js`) backed by Google Places photo proxy (`/api/cafes/photo`) and BREWLY crest logo placeholders (`CafePhoto.jsx`) |

---

## Technology Stack

| Layer | Technology | Version / Notes |
|---|---|---|
| **Frontend UI** | React + React Router | `react` 19, `react-router-dom` 7 (lazy-loaded route chunks) |
| **Build & Styling** | Vite + Tailwind CSS | `vite` 8, `@tailwindcss/vite` 4 (`dark` class theme) |
| **Animations & Icons** | Motion + Lucide React | `motion` 14, `lucide-react` |
| **Maps** | Leaflet + OpenStreetMap | `leaflet` interactive map & custom HTML marker pins |
| **HTTP Client** | Axios | Shared instance with JWT bearer & 401 interceptors |
| **Backend Runtime** | Node.js + Express | `express` 5 REST API with `cors` & `express-validator` |
| **Database** | MongoDB + Mongoose | `mongoose` 9 (`User`, `Favourite`, `Review`, `RecentlyViewed`) |
| **Authentication** | JWT + bcryptjs | `jsonwebtoken` 9, `bcryptjs` 3 |
| **Places Data** | Google Places API (New) | `places.googleapis.com/v1` with in-memory/temp-disk cache & Nearby Search fallback |

---

## System Architecture

```mermaid
flowchart TB
    U[User] --> FE[React 19 + Vite Frontend]
    FE -->|Axios + JWT| API[Express 5 REST API]
    FE -->|Tiles| OSM[OpenStreetMap via Leaflet]

    API --> AUTH[Auth & User Routes]
    API --> SOCIAL[Favourites, Reviews & Recently Viewed]
    API --> CAFES[Cafe Discovery & Photo Proxy]

    AUTH --> DB[(MongoDB)]
    SOCIAL --> DB

    CAFES --> CACHE[(Places Cache / Nearby Fallback)]
    CAFES -->|X-Goog-Api-Key| GP[Google Places API New]
```

### Data & Photography Design
- **MongoDB** stores only application-owned data (`Users`, `Favourites`, `Reviews`, `RecentlyViewed` referencing Google `placeId`s).
- **Google API key privacy:** `GOOGLE_MAPS_API_KEY` stays strictly on the backend in `backend/.env` and is never exposed in frontend code or error responses.
- **Quota & performance resilience:** `backend/services/googlePlacesService.js` caches search (`30m`), nearby (`30m`), and place details (`6h`) results in memory and OS temp storage, and falls back cleanly to area-aware Nearby Search (`places:searchNearby`) + indexed results if Google's `SearchTextRequest` daily quota is reached.
- **Outlet-specific photography:** Curated local photos live in `frontend/public/cafe-images/` mapped strictly by exact `placeId` in `frontend/src/config/cafeImageMap.js` (never matched by cafe name alone). Outlets without curated or upstream photos automatically render the BREWLY crest placeholder (`CafePhoto.jsx`).

---

## API Endpoints

Base URL: `http://localhost:5000/api`

| Group | Method & Path | Auth | Description |
|---|---|:---:|---|
| **Health** | `GET /api/health` | Public | API status and timestamp check |
| **Auth** | `POST /api/auth/register` | Public | Register user account (validates name, email, 8+ char password) |
| **Auth** | `POST /api/auth/login` | Public | Authenticate user and issue JWT |
| **Auth** | `GET /api/auth/me` | JWT | Fetch authenticated user |
| **Users** | `GET /api/users/profile` | JWT | Fetch profile info |
| **Users** | `PUT /api/users/profile` | JWT | Update display name |
| **Users** | `PUT /api/users/preferences` | JWT | Update taste/ambience preference tags |
| **Cafes** | `GET /api/cafes/nearby?latitude=&longitude=&radius=` | Public | Live nearby cafes search |
| **Cafes** | `GET /api/cafes/search?query=` | Public | Text search with cache & Nearby fallback |
| **Cafes** | `GET /api/cafes/photo?name=&maxWidthPx=` | Public | Validated Google Places photo media proxy |
| **Cafes** | `GET /api/cafes/:placeId` | Public | Detailed outlet info |
| **Favourites** | `GET /api/favourites`, `POST /api/favourites`, `DELETE /api/favourites/:placeId` | JWT | Manage saved cafe `placeId`s |
| **Reviews** | `GET /api/reviews/:placeId` | Public | List outlet reviews |
| **Reviews** | `POST /api/reviews`, `PUT /api/reviews/:id`, `DELETE /api/reviews/:id` | JWT | Create, edit, or delete user reviews |
| **Recently Viewed** | `GET /api/recently-viewed`, `POST /api/recently-viewed`, `DELETE /api/recently-viewed` | JWT | Read, record, or clear viewing history |

---

## Project Structure

```text
Brewly-1/
├── backend/
│   ├── config/db.js
│   ├── controllers/         # auth, cafe, favourite, recentlyViewed, review, user
│   ├── middleware/          # authMiddleware, errorMiddleware, validateMiddleware
│   ├── models/              # User, Favourite, Review, RecentlyViewed
│   ├── routes/              # authRoutes, userRoutes, cafeRoutes, favouriteRoutes, reviewRoutes, recentlyViewedRoutes
│   ├── services/googlePlacesService.js
│   ├── utils/               # asyncHandler, generateToken
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   ├── cafe-images/     # Curated outlet images mapped by placeId
│   │   └── favicon.png
│   ├── src/
│   │   ├── assets/images/brewly-logo.png
│   │   ├── components/      # cafe/ (cards, map, filters, gallery, reviews), common/, layout/
│   │   ├── config/cafeImageMap.js
│   │   ├── context/         # AuthContext, ThemeContext
│   │   ├── hooks/           # useAuth, useGeolocation, useTheme
│   │   ├── pages/           # Home, Explore, CafeDetails, About, Login, Signup, Favourites, Profile
│   │   ├── routes/AppRoutes.jsx
│   │   ├── services/        # api, authService, cafeService, favouriteService, recentlyViewedService, reviewService, userService
│   │   └── utils/           # distance, errorHandler, motionVariants, placeNormalizer
│   ├── .env.example
│   ├── index.html
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Installation & Running Locally

### Prerequisites
- Node.js (v18+ recommended) and npm
- MongoDB running locally or a MongoDB Atlas URI
- Google Cloud API key with **Places API (New)** enabled

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` based on [backend/.env.example](file:///C:/Users/HP/OneDrive/Desktop/Brewly-1/backend/.env.example):

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/brewly
JWT_SECRET=replace_with_a_strong_secret
GOOGLE_MAPS_API_KEY=your_google_places_api_key
```

Start the backend server:

```bash
npm run dev
# or
npm start
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env` based on [frontend/.env.example](file:///C:/Users/HP/OneDrive/Desktop/Brewly-1/frontend/.env.example):

```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite dev server (and verify lint/build):

```bash
npm run dev
npm run lint
npm run build
```

Open `http://localhost:5173` in your browser.

---

## Security Practices

- Passwords hashed with `bcryptjs` prior to database storage; JWT verified on all protected user/social routes.
- Google Places API keys kept exclusively in `backend/.env` and excluded from frontend bundles and sanitized error responses.
- Strict regex validation (`places/<id>/photos/<id>`) and `Cross-Origin-Resource-Policy: cross-origin` headers on `/api/cafes/photo`.
- Express request validation via `express-validator` and explicit CORS origin allowlisting via `CLIENT_URL`.

---

## Development Roadmap

| Phase | Activity | Status |
|:---:|---|:---:|
| 01 | Planning & Requirements | Completed |
| 02 | GitHub Repository Setup | Completed |
| 03 | README & Gitignore | Completed |
| 04 | Architecture & Database Design | Completed |
| 05 | Backend Development | Completed |
| 06 | API Testing | Completed |
| 07 | Frontend Development (8 Pages, Theme & Motion) | Completed |
| 08 | Frontend-Backend Integration | Completed |
| 09 | Application Testing & Hardening | Completed |
| 10 | Caching, Fallback & Verification | Completed |
| 11 | Deployment | Pending |
| 12 | Final Release | Pending |

---

## Developer

**Gargi Verma**  
B.Tech – Computer Science and Engineering

---

<div align="center">

**BREWLY**  
Discover. Explore. Sip.

</div>
