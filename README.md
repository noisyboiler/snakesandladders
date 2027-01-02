# 🐍🪜 Snakes & Ladders World

**Code**

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Uvicorn](https://img.shields.io/badge/Uvicorn-499848?logo=gunicorn&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Create React App](https://img.shields.io/badge/Create_React_App-09D3AC?logo=createreactapp&logoColor=white)
![CRACO](https://img.shields.io/badge/CRACO-7B42BC?logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?logo=shadcnui&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Yarn](https://img.shields.io/badge/Yarn-2C8EBB?logo=yarn&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![WebSockets](https://img.shields.io/badge/WebSockets-010101?logo=socketdotio&logoColor=white)
![Motor](https://img.shields.io/badge/Motor_Async_Mongo-47A248?logo=mongodb&logoColor=white)
![Sonner](https://img.shields.io/badge/Sonner_Toasts-000000?logo=react&logoColor=white)
![Lucide Icons](https://img.shields.io/badge/Lucide_Icons-F56565?logo=lucide&logoColor=white)

**Infrastructure**

![Tigris](https://img.shields.io/badge/Tigris_Object_Storage-FF6B35?logo=amazons3&logoColor=white)
![Resend Email](https://img.shields.io/badge/Resend_Email_(Emergent_fallback)-000000?logo=resend&logoColor=white)
![Google OAuth](https://img.shields.io/badge/Google_OAuth_(Emergent_managed)-4285F4?logo=google&logoColor=white)
![YouTube Data API](https://img.shields.io/badge/YouTube_Data_API-FF0000?logo=youtube&logoColor=white)
![Wikimedia Commons](https://img.shields.io/badge/Wikimedia_Commons-006699?logo=wikimediafoundation&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![WebSockets + HTTPS polling](https://img.shields.io/badge/WebSockets_+_HTTPS_polling-010101?logo=socketdotio&logoColor=white)
![Emergent Hosting](https://img.shields.io/badge/Emergent_Hosting-111111?logo=vercel&logoColor=white)
![snakesandladders.world](https://img.shields.io/badge/snakesandladders.world-2EA44F?logo=globe&logoColor=white)

**Contributors & project**

[![Contributors](https://img.shields.io/github/contributors/noisyboiler/snakesandladders)](https://github.com/noisyboiler/snakesandladders/graphs/contributors)
[![Last commit](https://img.shields.io/github/last-commit/noisyboiler/snakesandladders)](https://github.com/noisyboiler/snakesandladders/commits)
[![Commit activity](https://img.shields.io/github/commit-activity/m/noisyboiler/snakesandladders)](https://github.com/noisyboiler/snakesandladders/commits)
[![Repo size](https://img.shields.io/github/repo-size/noisyboiler/snakesandladders)](https://github.com/noisyboiler/snakesandladders)
[![Open issues](https://img.shields.io/github/issues/noisyboiler/snakesandladders)](https://github.com/noisyboiler/snakesandladders/issues)
[![Stars](https://img.shields.io/github/stars/noisyboiler/snakesandladders?style=social)](https://github.com/noisyboiler/snakesandladders/stargazers)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Snakes & Ladders — Uniting the World. Python (FastAPI) backend + React frontend + MongoDB. Open source under the [MIT License](LICENSE).**

The classic board game — bigger, brighter, and around the globe! Race up to 100 squares across Egypt, Japan and Brazil. Climb magic ladders, dodge slippery snakes, and shake the wobbly dice to win the Golden Trophy. Play against friendly robots, friends on the same screen, or real players around the world.

---

## 🧰 What this project is built with

| Part | Technology |
|------|-----------|
| **Frontend** | A **React single-page app** (a standard **JavaScript** project — **not** TypeScript) created with **Create React App** and extended with **CRACO**. Styled with **Tailwind CSS**. Uses React 19. |
| **Backend** | A **Python FastAPI** server (runs on **uvicorn**). Talks to MongoDB with **Motor** (async). |
| **Database** | **MongoDB** (stores players, scores, coins, invites, the shop, and live games). |
| **Real-time play** | **WebSockets** for online matches, presence, and invites. |

---

## 🏠 Run it locally (on your own computer)

This is written for someone exploring the code for the first time. Every step says what to type and **what success looks like**.

### ⚡ Quick start with the scripts (easiest way — Mac/Linux)

Don't want to do each step by hand? There's a script that does it all for you. From the project folder:

```bash
# make the scripts runnable (only needed once)
chmod +x run-local.sh run-local.zsh stop-local.sh

# start the whole game (MongoDB + backend + frontend)
./run-local.sh        # …or, if you use zsh:  ./run-local.zsh
```

The script checks you have Python 3, Node, Yarn and MongoDB (or Docker), starts MongoDB if needed, sets up the backend and frontend, and prints the address to open (**http://localhost:3000**). Press **Ctrl+C** in that window to stop everything cleanly.

To stop everything without the script window open:

```bash
./stop-local.sh
```

> The first run takes a few minutes (it installs all the dependencies). After that it starts in seconds. If anything is missing, the script tells you exactly what to install. Logs live in the `./logs` folder.

**Prefer to do it yourself, or on Windows?** Follow the manual steps below.

### What you need installed first

| Tool | Version this project uses | How to check you have it |
|------|---------------------------|--------------------------|
| **Python** | 3.11 or newer | `python3 --version` (Mac/Linux) or `python --version` (Windows) |
| **Node.js** | 24 (18+ is fine) | `node --version` |
| **Yarn** | 1.22+ (**use Yarn, not npm**) | `yarn --version` — install with `npm install -g yarn` if missing |
| **MongoDB** | 6+ | `mongod --version` |

> **Tip:** If MongoDB isn't installed, on a Mac run `brew tap mongodb/brew && brew install mongodb-community`, on Windows download the free "MongoDB Community Server" from mongodb.com.

---

### Step 1 — Get the code

```bash
git clone <your-repo-url> snakes-ladders-world
cd snakes-ladders-world
```

**Success looks like:** you're now inside the project folder. Run `ls` (Mac/Linux) or `dir` (Windows) and you should see `backend` and `frontend` folders.

---

### Step 2 — Set up the backend (Python)

**Mac / Linux:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
## pip install --extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/ -r requirements.txt
```

**Windows (Command Prompt or PowerShell):**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

**Success looks like:** lots of packages download and install, ending with no red errors. Your terminal prompt now starts with `(venv)` — that means the virtual environment is active.

---

### Step 3 — Create the backend settings file (`.env`)

Still inside the `backend` folder, create a file named `.env` (just `.env`, no other name) and paste this in:

```
MONGO_URL=mongodb://localhost:27017
DB_NAME=snakes_ladders_world
CORS_ORIGINS=*
```

**Mac / Linux** — create it with:
```bash
cat > .env << 'EOF'
MONGO_URL=mongodb://localhost:27017
DB_NAME=snakes_ladders_world
CORS_ORIGINS=*
EOF
```

**Windows** — open Notepad, paste the 3 lines above, and save it as `.env` in the `backend` folder (choose "All Files" as the file type so it isn't saved as `.env.txt`).

> **What are these?**
> - `MONGO_URL` — where MongoDB is running (the default local address above).
> - `DB_NAME` — the name of the database the game creates automatically.
> - `CORS_ORIGINS` — which websites may call the backend. `*` means "allow everything", which is fine for local tinkering.
>
> **Optional keys** (only needed for some features — see the "Cloud services" section at the bottom): `YOUTUBE_API_KEY`, `TIGRIS_*` (owner's own file storage), `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (owner's own Google sign-in), plus Emergent-managed keys for email and AI. **Every one is optional** — each feature only switches on when its keys exist, and the game keeps working without them.

---

### Step 4 — Start MongoDB

Open a **new terminal window** (leave the backend one alone for now).

**Mac:**
```bash
brew services start mongodb-community
```

**Windows:** MongoDB usually starts automatically as a Windows service. If not, open "Services", find "MongoDB", and click Start. (Or run `mongod` in a terminal.)

**Success looks like:** no error. You can check it's alive by running `mongosh` (or `mongo`) — it should connect and show a prompt. Type `exit` to leave.

---

### Step 5 — Start the backend server

Go back to your **backend terminal** (the one with `(venv)` active) and run:

```bash
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

**Success looks like:** you see lines ending with something like:
```
INFO:     Uvicorn running on http://0.0.0.0:8001 (Press CTRL+C to quit)
INFO:     Application startup complete.
```

Quick check — open a browser and go to **http://localhost:8001/api/coin-league**. You should see a small bit of JSON like `{"entries":[]}`. That means the backend is alive! 🎉

> Leave this terminal running. The `--reload` flag means it restarts by itself whenever you edit a Python file.

---

### Step 6 — Set up the frontend (React)

Open a **new terminal window** (so the backend keeps running in the other one).

```bash
cd frontend
yarn install
```

**Success looks like:** packages download (this can take a minute the first time) and it ends with something like `Done in 30s`.

---

### Step 7 — Create the frontend settings file (`.env`)

Inside the `frontend` folder, create a file named `.env` with this one line:

```
REACT_APP_BACKEND_URL=http://localhost:8001
```

**Mac / Linux:**
```bash
echo "REACT_APP_BACKEND_URL=http://localhost:8001" > .env
```

**Windows** — Notepad → paste the line → save as `.env` in the `frontend` folder ("All Files").

> **What is this?** It tells the React app where your backend is. `http://localhost:8001` is the backend you started in Step 5.

---

### Step 8 — Start the frontend

Still in the `frontend` terminal:

```bash
yarn start
```

**Success looks like:** the terminal shows `Compiled successfully!` and your web browser **opens automatically** to **http://localhost:3000**. If it doesn't open by itself, just type that address into your browser.

You should now see the **Snakes & Ladders World** home page! 🏆 Click **"Instant Game!"** to play against robots straight away — no sign-in needed.

---

## ▶️ The two addresses to remember

| What | Where |
|------|-------|
| **The game (open this one)** | http://localhost:3000 |
| **The backend API** | http://localhost:8001 |

---

## ⏹️ Stopping and restarting

**To stop everything:**
- In each running terminal window, press **Ctrl + C** (this stops the backend, then the frontend).
- MongoDB keeps running quietly in the background — that's fine. To stop it on a Mac: `brew services stop mongodb-community`. On Windows: stop the "MongoDB" service.

**To start again later** (after a reboot or closing everything):

1. **Start MongoDB** (Mac: `brew services start mongodb-community`; Windows: usually already running as a service).
2. **Start the backend** — open a terminal:
   - Mac/Linux: `cd backend && source venv/bin/activate && uvicorn server:app --host 0.0.0.0 --port 8001 --reload`
   - Windows: `cd backend && venv\Scripts\activate && uvicorn server:app --host 0.0.0.0 --port 8001 --reload`
3. **Start the frontend** — open a second terminal: `cd frontend && yarn start`
4. Open **http://localhost:3000**.

> You only need to do the `venv`, `pip install`, `.env` and `yarn install` steps **once**. After that, starting up is just the 3 commands above.

---

## ☁️ Cloud services — what runs on what, and how each one switches on

The game plays fully offline against **robots** and **same-screen friends** with nothing extra. Cloud features each switch on **only when their keys exist** — nothing breaks if a key is missing; that feature just quietly uses its fallback or stays hidden.

### File storage — Tigris (owner's own), with automatic fallback

All stored files (snake photos, ladder photos, shop photos, uploaded avatars) live in object storage.

- **With Tigris keys set** (`TIGRIS_ACCESS_KEY_ID`, `TIGRIS_SECRET_ACCESS_KEY`, `TIGRIS_BUCKET`, optionally `TIGRIS_ENDPOINT` — defaults to `https://t3.storage.dev`, region `auto`): everything reads and writes from the owner's own Tigris bucket. On startup the backend automatically copies any bundled photos into the bucket (only ones not already there).
- **Without them**: the app keeps using the previously configured Emergent object storage exactly as before — the live site never breaks.
- Avatars are only ever served through the backend (`/api/avatars/...`) — they are never publicly listable in the bucket.
- Check which backend is live right now: open `/api/integrations/status` on the backend URL.

### Google sign-in — Emergent-managed now, owner's own OAuth behind a switch

- **Right now**: the "Sign in with Google" button uses the Emergent-managed Google sign-in, because the owner's own Google client still returns `redirect_uri_mismatch` in Google Cloud Console.
- **To switch to the owner's own client later**: fix the Authorized redirect URIs in Google Cloud Console (below), then set `USE_OWN_GOOGLE_OAUTH=true` alongside `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` and restart the backend. Players land in the **same account** either way — matched by their Google-verified email.
- The own-OAuth code stays in place but is **off by default** (`USE_OWN_GOOGLE_OAUTH=false`), so it can be turned on without any code change.
- The grown-up check, email magic link, and email & password sign-in are unchanged either way.

**One-time setup in Google Cloud Console** (only needed when switching to your own client):

1. Go to https://console.cloud.google.com → create (or pick) a project → **APIs & Services → OAuth consent screen** → External, fill in the app name, save.
2. **Credentials → Create Credentials → OAuth client ID → Web application.**
3. Add these **Authorized JavaScript origins**:
   - `https://snakesandladders.world`
   - `https://www.snakesandladders.world`
   - the preview URL origin, e.g. `https://<your-preview-host>.preview.emergentagent.com`
4. Add these **Authorized redirect URIs**:
   - `https://snakesandladders.world/auth/oauth/callback/google`
   - `https://www.snakesandladders.world/auth/oauth/callback/google`
   - `https://<your-preview-host>.preview.emergentagent.com/auth/oauth/callback/google`
5. Copy the **Client ID** and **Client secret** into the app's secrets as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, then restart the backend.

### Email — owner's own Resend, with automatic fallback

Magic-link, password-reset and notification emails are sent by:

- **With `RESEND_API_KEY` and `SENDER_EMAIL` both set**: the owner's own Resend account (`SENDER_EMAIL` is the from address, shown as "Snakes & Ladders World Game <you@yourdomain>"). Verify the sending domain in Resend so mail isn't flagged.
- **Without them**: the previous Emergent-managed email keeps sending, so nothing breaks.
- **Automatic safety net**: if Resend ever rejects a send (e.g. an invalid key or an unverified sender domain), that email automatically falls back to the Emergent-managed service, so sign-in emails never stop while the Resend setup is fixed.

### Still Emergent-managed (not switched — awaiting the owner's decision)

| Feature | Current service | What would replace it |
|---------|-----------------|------------------------|
| **History-helper AI Q&A** | Emergent universal LLM key (`emergentintegrations`) | The owner's own OpenAI/Anthropic/Gemini API key |
| **Admin YouTube title/thumbnail lookup** | YouTube Data API | Already the owner's own key — set `YOUTUBE_API_KEY` |
| **Online multiplayer across the internet** | The hosted deployment | Works locally between devices on the same Wi-Fi with nothing extra |

Everything else (playing, coins, the leaderboard, the shop, the family videos, robot and same-screen games) works locally out of the box.

---

## 🔧 Troubleshooting

| Problem | Fix |
|---------|-----|
| **"Port 8001 already in use"** | Something else is using that port. Either close it, or change the port: `uvicorn server:app --port 8002 --reload` and update `REACT_APP_BACKEND_URL=http://localhost:8002` in the frontend `.env`. |
| **"Port 3000 already in use"** | When you run `yarn start` it will ask "Would you like to run the app on another port instead?" — type `Y`. |
| **Backend can't reach MongoDB** | Make sure MongoDB is actually running (Step 4). Check `MONGO_URL` in `backend/.env` points to `mongodb://localhost:27017`. |
| **Frontend shows a blank page or API errors** | Check the backend is running (open http://localhost:8001/api/coin-league). Check `REACT_APP_BACKEND_URL` in `frontend/.env` matches the backend port, then restart `yarn start`. |
| **CORS errors in the browser console** | Make sure `CORS_ORIGINS=*` is in `backend/.env`, then restart the backend. |
| **Online multiplayer doesn't connect** | The game uses **WebSockets** for online play. Locally this works between devices on the same Wi-Fi — have them open `http://<your-computer's-local-IP>:3000` and make sure the frontend `.env` on those devices points to your computer's IP too (e.g. `REACT_APP_BACKEND_URL=http://192.168.1.20:8001`). |
| **`pip install` fails** | Make sure your virtual environment is active (you see `(venv)` in the prompt) and you're using Python 3.11+. |
| **`yarn install` fails** | Make sure you're using **Yarn** (`yarn install`), not `npm install`. |

---

## 👥 Contributors

Thanks to everyone who has helped build Snakes & Ladders World!

[![Contributors](https://contrib.rocks/image?repo=noisyboiler/snakesandladders)](https://github.com/noisyboiler/snakesandladders/graphs/contributors)

---

## 📄 License

This project is open source under the **MIT License** — see the [LICENSE](LICENSE) file.

---

Made with ❤️ for explorers everywhere. Share it with your friends and family to grow the community!
