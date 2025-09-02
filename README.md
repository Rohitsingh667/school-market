- Next.js pages (no app router) with React 19
- API route at `src/pages/api/schools/index.js`
- MySQL via `mysql2/promise`
- Image uploads saved to `public/schoolImages/` (or use an external image URL)

## Quick start

1. Prereqs

- Node 18+ and npm
- A MySQL database you can connect to

2. Install deps

```bash
npm install
```

3. Environment
   Create a `.env.local` in the project root with your DB creds (don’t commit real secrets):

```
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=your_user
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=your_database
```

4. Run it

```bash
npm run dev
```

Open http://localhost:3000

That’s it — the first request will auto-create the `schools` table if it’s missing.

## How it works

- Add School page: `src/pages/addSchool.jsx`
  - Uses react-hook-form for validation
  - Choose a file to upload OR paste an image URL
  - If neither is provided, we show a friendly placeholder image
- View Schools page: `src/pages/showSchools.jsx`
  - Server-side fetch from MySQL
  - Responsive grid of cards
  - Browse by location chips (`?city=CityName`)

## API

- POST `/api/schools` → create a school record
  - JSON body fields: `name`, `address`, `city`, `state`, `contact`, `email_id`, optional `imageUrl`, optional uploaded `image` (handled on the client, sent as dataURL)
- GET `/api/schools` → list all schools (id, name, address, city, image)

## Project map

- `src/pages/index.jsx` → small landing with CTAs
- `src/pages/addSchool.jsx` → the form
- `src/pages/showSchools.jsx` → the catalog + location chips
- `src/pages/api/schools/index.js` → REST API
- `src/lib/db.js` → MySQL pool + schema creation
- `src/styles/schools.module.css` → all the styles
