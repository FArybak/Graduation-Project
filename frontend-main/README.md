# frontend-main

## Quick start

1. Install dependencies:
   - `npm install`
2. Create a `.env` file in project root (copy from `.env.example`).
3. Run server:
   - `npm start`
4. Open `index.html` in browser.

## Required environment variables

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`

## Admin login

The admin account is handled by the backend because the admin is not stored in the students or training_providers tables.

Default demo credentials:

- Email: `admin@tadreebcom.com`
- Password: `admin123`

You can change them in `.env` using:

```env
ADMIN_EMAIL=admin@tadreebcom.com
ADMIN_PASSWORD=admin123
```
