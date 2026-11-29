# SkillSwap deployment

## 1. MongoDB Atlas
Create a free MongoDB cluster, create a database user, and allow network access from your deployment provider (for a simple first deployment, Atlas Network Access can temporarily allow `0.0.0.0/0`; use stronger restrictions where practical). Copy the MongoDB connection string and replace the password placeholder.

## 2. Deploy backend on Render
Push this project to GitHub. In Render, create a **New Web Service** and connect the repository.
- Root Directory: `skillswap/server`
- Build Command: `npm install`
- Start Command: `npm start`

Add these environment variables in Render:
- `MONGO_URI` = your MongoDB Atlas connection string
- `ACCESS_TOKEN_SECRET` = a long random secret
- `REFRESH_TOKEN_SECRET` = a different long random secret
- `ACCESS_TOKEN_EXPIRES` = `15m`
- `REFRESH_TOKEN_EXPIRES` = `7d`
- `CLIENT_URL` = your Vercel frontend URL (add after deploying frontend; e.g. `https://your-app.vercel.app`)
- `NODE_ENV` = `production`

Render provides a backend URL such as `https://your-api.onrender.com`. Do not add `/api` to `VITE_API_URL`.

## 3. Deploy frontend on Vercel
Import the same GitHub repository in Vercel.
- Root Directory: `skillswap/client`
- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

Add environment variable:
- `VITE_API_URL` = your Render backend URL, e.g. `https://your-api.onrender.com`

Deploy. Then copy the Vercel URL into Render's `CLIENT_URL` environment variable and redeploy/restart the backend.

## 4. Important
- Do not upload `.env` files or secrets to GitHub.
- `npm run seed` is optional and creates demo users; run it only if you want demo data. If using it, run it once against the production database, not on every deploy.
- Test registration, login, profile, search, and swap requests on the deployed site.
