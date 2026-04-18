# 🧠 DSA Revision Intelligence System (DRIS)

A production-grade, stateless backend system designed to help you track and master Data Structures and Algorithms (DSA) problems using Spaced Repetition logic. Built with Node.js, MongoDB, and Telegram Webhooks.

## 🚀 Overview

DRIS acts as your personal revision assistant. You add problems directly through Telegram, and the system automatically calculates exactly when you need to revise them next based on a spaced repetition interval: `[0, 1, 3, 7, 21]` days.

Every morning at 5:00 AM IST, the system beams an interactive checklist directly to your Telegram chat, helping you review your tasks and stay consistent.

## 🛠️ Architecture & Flow

This system is built to be **100% serverless compatible** (e.g., Deployable on Vercel) and uses a purely event-driven flow:

1. **Adding a Problem**:
   - You message the Telegram bot or click `[➕ Add Problem]`.
   - The Bot uses a `BotState` MongoDB collection to handle conversational state, capturing the problem name seamlessly without needing the Node.js server to persist memory.
   - 5 unique `Revision` tasks are instantly generated and injected into the Database.

2. **The Daily Awakening**:
   - A GitHub Action (`.github/workflows/daily-scheduler.yml`) acts as an external chronometer.
   - At 5:00 AM IST, it hits the `/today-revisions` REST endpoint on your deployment.
   - The backend queries MongoDB for any `PENDING` revisions where `revisionDate <= TODAY`.
   - The bot compiles this into a beautiful message and broadcasts it.

3. **Carry Forward Logic**:
   - Missed yesterday's tasks? No problem.
   - The backend NEVER mutates the historical `revisionDate` for missed tasks. Instead, the dynamic query strictly fetches anything less than or equal to the current date. Old tasks simply show up alongside new tasks automatically, neatly labeled as `(Carried Forward)`.

4. **Interactive Checking**:
   - Clicking `[✅ OK]` spawns an inline Telegram Keyboard with checkboxes.
   - Toggling the checkboxes directly updates the `BotState` in MongoDB.
   - Hitting `[✅ Submit]` mass updates the selected tasks to `DONE`, leaving the unchecked ones behind for tomorrow!

## ⚙️ Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   MONGODB_URI=your_mongo_url
   TELEGRAM_BOT_TOKEN=your_bot_token
   TELEGRAM_CHAT_ID=your_chat_id
   ```

3. **Run the server**:
   ```bash
   npm start
   ```

4. **Testing Webhooks**:
   Use a tool like `localtunnel` or `ngrok` to expose your `localhost:3000` to the internet, then register the URL with Telegram:
   ```bash
   https://api.telegram.org/bot<TOKEN>/setWebhook?url=<YOUR_PUBLIC_URL>/telegram-webhook
   ```

## 🗄️ Database Management
A utility script is included to quickly seed or wipe your local database:
- `node manage-data.js seed` -> Populates dummy tasks
- `node manage-data.js clear` -> Erases everything
