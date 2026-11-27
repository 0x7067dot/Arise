# Arise

A to-do app inspired by *Solo Leveling*. Every task is a **quest**. Clearing a quest earns XP, XP raises your **level**, and levels move your **rank** from E-Rank Hunter up to National Level.

- **Frontend:** React 19, Vite, Tailwind CSS v4, shadcn/ui, React Router
- **Backend:** Node.js, Express 5, Mongoose
- **Database:** MongoDB Atlas (hosted)

![Arise status screen showing a level 12 D-Rank Hunter](docs/screenshots/home.jpg)

---

## Screenshots

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/menu.jpg" alt="System menu open from the top-left button">
      <p align="center"><b>System menu</b>: the ☰ button opens Add a Task, History and Roadmap</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/quests.jpg" alt="Add a Task page with the special quest form and daily quest board">
      <p align="center"><b>Add a Task</b>: create special quests and clear daily ones</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/level-up.jpg" alt="Level up notification from level 12 to 13">
      <p align="center"><b>Level up</b>: the System's notification when you reach a new level</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/history.jpg" alt="History page with stats, XP-per-day chart and quest log">
      <p align="center"><b>History</b>: stats, XP per day and a log of every cleared quest</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/roadmap.jpg" alt="Roadmap page showing the rank ladder from E to National Level">
      <p align="center"><b>Roadmap</b>: the climb from E-Rank to National Level</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/admin.jpg" alt="Admin board listing daily quests with editable XP rewards">
      <p align="center"><b>Admin Board</b>: set daily quests and their XP rewards</p>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/mobile-home.jpg" alt="Status screen on mobile" width="230">
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-menu.jpg" alt="System menu on mobile" width="230">
  <br>
  <b>Mobile</b>: the layout adapts to small screens
</p>

> The screenshots use demo data.

---

## Features

| Screen | What it does |
| --- | --- |
| **Status (home)** | Shows only your current level, your name and your rank tag, with a thin XP bar. Click your name to rename yourself. |
| **System menu** | The ☰ button in the top-left opens a menu with *Add a Task*, *History* and *Roadmap*. |
| **Add a Task** | Create **special quests** (one-off tasks) and choose how much XP each one is worth. Clear daily and special quests from the quest board. |
| **History** | Your stats, a chart of XP earned per day over the last 14 days, and a day-by-day log of every quest you cleared. |
| **Roadmap** | The rank ladder (E → D → C → B → A → S → National), the XP each rank needs, and how far you are from the next one. |
| **Admin Board** | Protected by a key. Create, edit, pause and delete **daily quests** and set their XP rewards. |

### Quest types

- **Daily quests** are set up on the Admin Board, where their XP is also decided. Each one can be cleared **once per day** and resets the next day.
- **Special quests** are created by the player, who picks the reward. Each one can be cleared once, and then it is done.

### Levelling rules

Reaching the next level costs `100 × current level` XP:

| Level | XP to reach the next level | Total XP to reach this level |
| --- | --- | --- |
| 1 | 100 | 0 |
| 2 | 200 | 100 |
| 10 | 1,000 | 4,500 |
| 50 | 5,000 | 122,500 |

| Rank | Levels |
| --- | --- |
| E | 1–9 |
| D | 10–19 |
| C | 20–34 |
| B | 35–49 |
| A | 50–74 |
| S | 75–99 |
| National Level | 100+ |

The rules live in one file, [`server/src/utils/leveling.js`](server/src/utils/leveling.js), so they are easy to tweak.

---

## Project structure

```
.
├── client/                 React frontend (Vite)
│   └── src/
│       ├── components/     Layout, menu, XP bar, rank badge, quest card, chart…
│       │   └── ui/         shadcn/ui components
│       ├── context/        PlayerContext: shared player state and level-up events
│       ├── lib/api.js      All HTTP calls to the backend
│       └── pages/          Home, Quests, History, Roadmap, Admin
├── server/                 Express backend
│   └── src/
│       ├── config/         Environment loading and MongoDB connection
│       ├── controllers/    Request handlers (business logic)
│       ├── middleware/     Admin auth, 404 and error handling
│       ├── models/         Mongoose schemas: Player, Task, Completion
│       ├── routes/         URL → controller mapping
│       ├── utils/          Levelling maths, dates, HTTP errors
│       ├── app.js          Express app (middleware + routes)
│       └── index.js        Entry point: connect to the DB, then listen
└── package.json            Root scripts to run both apps together
```

---

## Getting started

### 1. Prerequisites

- Node.js 20 or newer
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

### 2. Set up MongoDB Atlas

1. Create a free cluster.
2. Under **Database Access**, add a database user with a password.
3. Under **Network Access**, add your IP address, or `0.0.0.0/0` for development only.
4. Click **Connect → Drivers** and copy the connection string.

### 3. Configure environment variables

Copy the example file and fill in your values:

```bash
cp server/.env.example server/.env
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | yes | Your Atlas connection string. Put the database name before the `?`, e.g. `.../arise?retryWrites=true` |
| `ADMIN_KEY` | yes | The secret you type to unlock the Admin Board. Use a long random string. |
| `PORT` | no | API port. Defaults to `5050`. Avoid `5000` on macOS, because AirPlay Receiver already uses it. |
| `CLIENT_ORIGIN` | no | URL the frontend runs on, used for CORS. Defaults to `http://localhost:5173`. |
| `TIMEZONE` | no | IANA timezone that decides when daily quests reset, e.g. `Asia/Kolkata`. Defaults to `UTC`. Set it to your own timezone. |

> `.env` and `.env.example` are both listed in `.gitignore`, so neither is pushed. Never commit real credentials.

### 4. Install and run

```bash
npm run install:all   # installs root, server and client dependencies
npm run dev           # starts the API on :5050 and the client on :5173
```

Open <http://localhost:5173>. Then:

1. Go to ☰ → **Admin Board**, enter your `ADMIN_KEY` and add a few daily quests.
2. Go to ☰ → **Add a Task**, create a special quest and clear some quests.
3. Watch your level go up.

During development, Vite forwards every `/api/*` request to the Express server (see `client/vite.config.js`), so the frontend needs no extra configuration. If you deploy the client separately, set `VITE_API_URL` to the API's base URL when you build it.

---

## API reference

Base URL: `http://localhost:5050/api`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `GET` | `/player` | Level, rank, XP progress, streak and today's stats |
| `PATCH` | `/player` | Rename the player. Body: `{ "name": "Sung" }` |
| `GET` | `/tasks` | Active daily quests (each with `completedToday`) and open special quests. Optional `?type=daily\|special` |
| `POST` | `/tasks` | Create a special quest. Body: `{ "title", "points", "description?" }` |
| `POST` | `/tasks/:id/complete` | Clear a quest. Returns the XP awarded, `leveledUp`, `rankedUp` and the updated player |
| `DELETE` | `/tasks/:id` | Abandon an open special quest |
| `GET` | `/history` | Paginated log of cleared quests. `?page=1&limit=20&type=daily\|special` |
| `GET` | `/history/summary` | XP and quest count per day. `?days=14` |
| `GET` | `/roadmap` | Every rank with the XP it requires, plus the player's position |

**Admin endpoints** need the header `x-admin-key: <ADMIN_KEY>`:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/admin/verify` | Check that a key is valid |
| `GET` | `/admin/daily` | All daily quests, including paused ones |
| `POST` | `/admin/daily` | Create a daily quest. Body: `{ "title", "points", "description?" }` |
| `PATCH` | `/admin/daily/:id` | Update `title`, `points`, `description` or `active` |
| `DELETE` | `/admin/daily/:id` | Delete a daily quest. Its history entries are kept. |

Errors always come back as JSON: `{ "message": "..." }`, with `400` for validation errors, `401` for a bad admin key, `404` when something is not found and `409` when a quest has already been cleared.

---

## Backend concepts to explore in this codebase

These are useful to study if you are learning backend development:

- **Layered structure.** Each request goes through routes, then controllers, then models. Routes only map URLs, controllers hold the logic, and models define the data.
- **Centralised error handling.** Controllers `throw new HttpError(404, '...')`. Express 5 passes errors thrown in async handlers on to [`errorHandler.js`](server/src/middleware/errorHandler.js), which turns them into JSON responses.
- **Database-enforced rules.** A *partial unique index* on `Completion` (`task + dateKey`, daily quests only) means MongoDB itself refuses a second clear of the same daily quest on the same day, even if two requests arrive at once.
- **Atomic updates.** Clearing a special quest uses `findOneAndUpdate({ completed: false })`, so a double-click cannot award XP twice. XP is added with `$inc` rather than read → modify → write.
- **Denormalised history.** Each `Completion` stores a copy of the quest's title and points, so history stays accurate after a quest is edited or deleted.
- **Derived data.** Level and rank are never stored. They are calculated from `totalXp` every time, so they can never drift out of sync with it.
- **Constant-time key comparison.** [`adminAuth.js`](server/src/middleware/adminAuth.js) uses `crypto.timingSafeEqual`, so an attacker cannot learn the key from how long a comparison takes.

## Ideas for next steps

- User accounts with JWT authentication, so several hunters can each have their own progress
- Penalty quests for daily quests left unfinished, as in the anime
- Stat points (Strength, Agility…) awarded on level-up
- Tests with Jest or Vitest and Supertest
- Deployment: the API on Render or Railway, the client on Vercel or Netlify

## License

MIT
