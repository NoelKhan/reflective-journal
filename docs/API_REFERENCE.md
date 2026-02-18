# API Reference: Reflective Journal

## Authentication

- `POST /auth/signin` – Sign in user
- `POST /auth/signup` – Register new user
- `POST /auth/signout` – Sign out

## Journal Entries

- `GET /journal/:date` – Fetch entries for a date
- `POST /journal/:date` – Create/update entry
- `DELETE /journal/:date/:id` – Delete entry

## Media

- `POST /media/upload` – Upload media (photo/audio/video)
- `DELETE /media/:id` – Delete media

## Video Journal

- `GET /video` – List video journals
- `POST /video` – Create video journal

## Blog

- `GET /blog` – List blog posts
- `POST /blog` – Create blog post

## Notes

- All endpoints require authentication (Supabase Auth)
- Media uploads use Supabase Storage
- See code for detailed request/response shapes
