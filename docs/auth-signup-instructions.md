# Backend signup route (POST /api/auth/signup)

This repository contains the frontend (client) changes which post to `/api/auth/signup` when creating an account. Your backend (hosted on Render) must expose a matching endpoint that behaves like your existing `register` route.

Below are ready-to-use snippets for common backend types. Add the one that matches your backend and deploy on Render.

## 1) Express (recommended if backend is an Express app on Render)

Create or update `routes/auth.js` (or the file where you define auth routes):

```js
// routes/auth.js
const express = require('express');
const router = express.Router();
// import your existing register logic or User model
const User = require('../models/User'); // adjust to your path

// existing /register and /login assumed

// Alias signup -> register
router.post('/signup', async (req, res) => {
  const { email, password, name, institution, designation } = req.body;
  if (!email || !password || !name) return res.status(400).json({ error: 'Missing required fields' });

  try {
    // Prefer reusing existing register logic to avoid duplication
    // const newUser = await register({ email, password, name, institution, designation });

    // Minimal example using a Mongoose model (adjust for your stack):
    const newUser = await User.create({ email, password, name, institution, designation });

    // Remove sensitive fields before returning
    const user = { id: newUser._id, name: newUser.name, email: newUser.email, institution: newUser.institution, designation: newUser.designation };
    return res.status(201).json({ message: 'User created', user });
  } catch (err) {
    console.error('Signup error', err);
    return res.status(500).json({ error: 'Signup failed' });
  }
});

module.exports = router;
```

And ensure you mount the router in your main `app.js` / `index.js`:

```js
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);
```

Notes for Express on Render:
- Ensure CORS allows requests from your Vercel frontend origin (or set `origin: '*'` for testing).
- If you use sessions/cookies, configure `credentials: true` and set cookie SameSite/Secure appropriately.

---

## 2) Next.js (Pages Router) - if your backend is Next.js running on Render

Create `pages/api/auth/signup.js`:

```js
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { email, password, name, institution, designation } = req.body;
  if (!email || !password || !name) return res.status(400).json({ error: 'Missing required fields' });

  try {
    // Reuse your register logic here
    // const user = await registerUser({ email, password, name, institution, designation });

    // Or proxy to an existing register endpoint
    // const base = process.env.BACKEND_BASE_URL || '';
    // const r = await fetch(`${base}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req.body) });
    // const data = await r.json();
    // return res.status(r.status).json(data);

    // Minimal example response (replace with real logic):
    return res.status(201).json({ message: 'User created', user: { email, name, institution, designation } });
  } catch (e) {
    console.error('Signup failed', e);
    return res.status(500).json({ error: 'Signup failed' });
  }
}
```

---

## 3) Next.js (App Router) - app/api/auth/signup/route.ts

```ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, institution, designation } = body;
    if (!email || !password || !name) return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });

    // Call your internal register logic here and return the created user
    return NextResponse.json({ message: 'User created', user: { email, name, institution, designation } }, { status: 201 });
  } catch (err) {
    console.error('Signup error', err);
    return NextResponse.json({ error: 'Signup failed' }, { status: 500 });
  }
}
```

---

## Post-deploy checklist (Vercel + Render)
- In Vercel (frontend) set the environment variable `NEXT_PUBLIC_API_URL` to your Render backend base URL (e.g. `https://your-backend.onrender.com`).
- If your backend uses cookies/sessions, ensure CORS and cookie settings are correct and the frontend fetch includes `credentials: 'include'`.
- Test signup from the frontend and inspect network response; successful signup should return JSON including `user` so the frontend can set the user profile.

---

If you want, I can also open a PR instead of pushing directly to main. I pushed the branch `fix/auth-improve-signup-login` earlier; let me know if you'd like me to open a PR from that branch instead.
