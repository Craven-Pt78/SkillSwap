# SkillSwap - Peer Learning Exchange

Students teach a skill they know and learn a skill they want from each other, free of cost.

## Libraries
- Backend: express, mongoose, dotenv, bcrypt, jsonwebtoken
- Frontend: react, react-router-dom, Fetch API, Context API (Vite is the build tool)

## Setup
You need Node.js 20 or later and MongoDB (local, or a free MongoDB Atlas cluster).

Terminal 1 (backend):

    cd server
    npm install
    cp .env.example .env     # Windows: copy .env.example .env
    # edit .env: set MONGO_URI and the two token secrets
    npm run seed
    npm run dev

Terminal 2 (frontend):

    cd client
    npm install
    npm run dev

Open http://localhost:5173

## Demo accounts (created by the seed)
| Role | Email | Password |
|---|---|---|
| Admin | ADMIN_EMAIL from .env | ADMIN_PASSWORD from .env |
| User | asha@skillswap.test | Student@123 |
| User | ravi@skillswap.test | Student@123 |
| User | meera@skillswap.test | Student@123 |

Asha and Ravi are a perfect match. These passwords are for local demos only.

## Collections
- **User**: name, email, passwordHash, refreshTokenHash, role, bio, skillsOffered[], skillsWanted[]
- **Skill**: name, key, category
- **SwapRequest**: from, to, skillOffered, skillWanted, message, status, completedAt
- **Feedback**: swap, from, to, rating, comment

Status flow: pending -> accepted -> completed, or pending -> rejected

## API
| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | /api/auth/register | Public | Register |
| POST | /api/auth/login | Public | Login |
| POST | /api/auth/refresh | Refresh token | New token pair |
| POST | /api/auth/logout | Logged in | Revoke refresh token |
| GET, PUT | /api/users/me | Logged in | View, update profile |
| GET | /api/users/matches | Logged in | Perfect matches |
| GET | /api/users/search?skill= | Logged in | Search by skill |
| GET | /api/users/:id | Logged in | Profile and feedback |
| GET | /api/skills | Logged in | List skills |
| GET, POST | /api/swaps | User | List, send requests |
| PATCH | /api/swaps/:id/accept | Receiver | Accept |
| PATCH | /api/swaps/:id/reject | Receiver | Reject |
| PATCH | /api/swaps/:id/complete | Either participant | Complete |
| POST | /api/feedback | Participant | Give feedback |
| GET | /api/admin/stats, /api/admin/users | Admin | Dashboard data |
| DELETE | /api/admin/users/:id | Admin | Delete user |
| POST | /api/admin/skills | Admin | Add skill |
| DELETE | /api/admin/skills/:id | Admin | Delete skill |

## Unique twist: Perfect matches
In `server/routes/users.js`:

    User.find({
      _id: { $ne: me._id },
      role: 'user',
      skillsOffered: { $in: me.skillsWanted },
      skillsWanted: { $in: me.skillsOffered },
    })

Both conditions must be true: they offer something I want AND want something I offer.

## Viva questions
1. **Why two tokens?** The access token is short lived (15 minutes), limiting damage if stolen. The refresh token (7 days) gets a new one without logging in again.
2. **What is refresh token rotation?** Each refresh token works once. The server stores only the hash of the current one.
3. **Why SHA-256 for refresh tokens but bcrypt for passwords?** bcrypt is deliberately slow and salted, which suits guessable passwords, but it reads only 72 bytes. A JWT is longer and already random.
4. **401 vs 403?** 401 means not authenticated. 403 means authenticated but not allowed.
5. **How does RBAC work?** `requireAuth` sets `req.user`, then `requireRole('admin')` checks the role.
6. **Why Context API?** Any component can read the logged in user without passing props down.
7. **What does populate do?** Replaces stored ObjectIds with the referenced documents.
8. **What does `$in` do?** Matches if the field contains any value from the given list.

## Known limitations
- The refresh token is kept in localStorage, so an XSS bug could expose it. An httpOnly cookie is safer in production.
- One active session per account: logging in on another device ends the earlier session after its access token expires.
- Either participant can mark a session completed.
- No rate limiting on login and no pagination (search returns up to 50 people).
