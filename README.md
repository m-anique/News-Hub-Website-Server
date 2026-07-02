# News Portal Backend

Node.js + Express + MongoDB backend for a React News Portal.
Built with plain MVC architecture — no Docker, no Redis, no microservices, no GraphQL.

## Tech Stack
- Express.js
- MongoDB + Mongoose
- JWT (access + refresh tokens, stored in httpOnly cookies)
- bcrypt (password hashing)
- multer (image uploads)
- express-validator
- helmet, cors, morgan, cookie-parser

## Folder Structure
```
backend/
  src/
    config/       -> DB connection
    controllers/   -> route handler logic
    models/        -> Mongoose schemas
    routes/        -> Express routers
    middlewares/    -> auth, roles, error handling, upload
    services/       -> token generation/cookie logic
    validators/    -> express-validator rules
    utils/          -> ApiError, ApiResponse, asyncHandler, ApiFeatures
    app.js         -> Express app setup
  uploads/          -> uploaded images (served statically)
  database/
    seedAdmin.js    -> creates first admin account
  server.js         -> entry point
  .env.example
```

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your values:
   ```
   cp .env.example .env
   ```
   Set `MONGO_URI` to your local or Atlas MongoDB connection string.
   Set strong random strings for `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`.

3. Make sure MongoDB is running (local `mongod`, or use MongoDB Atlas).

4. Create your first admin account:
   ```
   node database/seedAdmin.js
   ```
   Default admin login: `admin@newsportal.com` / `Admin@123`
   (Change this password after your first login.)

5. Start the server:
   ```
   npm run dev
   ```
   Server runs on `http://localhost:5000` by default.

6. Update your React frontend's API base URL to point to:
   ```
   http://localhost:5000/api/v1
   ```
   Make sure your frontend `fetch`/`axios` calls use `credentials: "include"` so
   cookies (access/refresh tokens) are sent correctly.

## Roles & Permissions

| Role   | Can do |
|--------|--------|
| user   | register, login, bookmark, comment, like, update own profile |
| author | create/edit/delete-draft articles, upload featured image, submit for approval, view own articles — **cannot publish directly** |
| admin  | manage users, approve/reject/publish/delete articles, manage categories, moderate comments, view dashboard & analytics, manage site settings |

## Article Status Flow
```
draft -> pending -> published
                 -> rejected -> (edit resets to draft) -> pending again
```

## API Overview (base: `/api/v1`)

### Auth (`/auth`)
- `POST /register`
- `POST /login`
- `POST /logout` (protected)
- `POST /refresh-token`
- `POST /forgot-password`
- `POST /reset-password/:token`
- `PATCH /change-password` (protected)
- `GET /me` (protected)

### Users (`/users`) — protected
- `PATCH /profile` — update own name/bio/avatar
- `GET /` — admin: list users (pagination/search/filter)
- `GET /:id` — admin
- `PATCH /:id` — admin: change role/isActive
- `DELETE /:id` — admin
- `PATCH /:id/make-author` — admin

### Articles (`/articles`)
- `GET /` — public, published only (supports `?page=&limit=&sort=&search=&category=`)
- `GET /:slug` — public, single article (increments views)
- `GET /id/:id` — protected, owner/admin, any status
- `GET /author/my-articles` — author/admin
- `POST /` — author/admin, multipart form with `featuredImage`
- `PATCH /:id` — author (own, non-published)/admin
- `DELETE /:id` — author (own draft only)/admin (any)
- `PATCH /:id/submit` — author: draft/rejected -> pending
- `PATCH /:id/like` — any logged-in user
- `GET /admin/all` — admin, all statuses
- `PATCH /:id/approve` — admin: pending -> published
- `PATCH /:id/reject` — admin: pending -> rejected (requires `rejectionReason`)

### Categories (`/categories`)
- `GET /` — public
- `POST /`, `PATCH /:id`, `DELETE /:id` — admin

### Comments (`/comments`)
- `GET /article/:articleId` — public
- `POST /` — protected
- `DELETE /:id` — owner/admin
- `GET /admin/all`, `PATCH /:id/moderate` — admin

### Bookmarks (`/bookmarks`) — protected
- `GET /`, `POST /:articleId`, `DELETE /:articleId`

### Notifications (`/notifications`) — protected
- `GET /`, `PATCH /:id/read`, `PATCH /read-all`, `DELETE /:id`

### Settings (`/settings`)
- `GET /` — public
- `PATCH /` — admin

### Dashboard (`/dashboard`) — protected
- `GET /admin` — admin summary stats
- `GET /author` — author summary stats

### Analytics (`/analytics`) — admin only
- `GET /articles-over-time`
- `GET /top-articles`
- `GET /users-over-time`
- `GET /category-distribution`

## Response Format
All responses follow this shape:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Description of what happened",
  "data": { }
}
```
Errors follow the same shape with `success: false` and an `errors` array for validation issues.

## Pagination / Filtering / Search / Sorting
Supported via query params on list endpoints, e.g.:
```
GET /api/v1/articles?page=2&limit=10&sort=-views&search=election&category=64f...
```
