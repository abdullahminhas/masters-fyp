# Cravie Frontend

Simple POS frontend built with Next.js. The backend is separate and should run alongside this app.

## Project Versions

- Node.js: v24.5.0
- MongoDB (backend): v6.0.25

## Installation

```bash
git clone https://github.com/abdullahminhas/masters-fyp.git
```
```bash
cd masters-fyp
```

Before running the project, install all required dependencies by running:

```bash
npm install
```

## Run

```bash
npm run dev
```

Start the backend first. You can run the backend with `npx nodemon index.js`, then run `npm run dev` for the frontend.

Frontend: http://localhost:3000  
Backend: http://localhost:3002

## Working

- User opens the frontend and logs in from `/login`.
- Frontend sends credentials to backend `POST /login`.
- Backend returns a token, stored in browser cookie.
- Protected pages (`/` and `/orders`) use that token for requests.
- Orders data is fetched from backend `GET /` and shown in UI.

## Project Structure

```text
masters-fyp/
├── app/
│   ├── page.js
│   ├── login/page.js
│   └── orders/page.js
├── components/
├── data/
├── lib/
├── middleware.js
└── package.json
```

## Backend Notes

- Backend is in a separate directory/repository.
- Frontend expects endpoint `POST /login`.
- Frontend expects endpoint `GET /`.


