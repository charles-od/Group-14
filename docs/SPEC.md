# DoseCare — Production Implementation Spec

Status: **Draft for approval**
Date: 2026-12-07
Owners: Charles (product), Qoder (implementation)

---

## 1. What exists today

DoseCare is a medication reminder app with three pieces:

| Piece | Stack | State |
|---|---|---|
| `server/` | Express 5 + Socket.IO, JSON file DB (`server/data/db.json`) | Single shared workspace for every visitor. No accounts. All state broadcast to every connected client. |
| `web/` | React 19 + webpack, Socket.IO client | Full UI: onboarding, today, schedule, medicines, history, settings, dose modal, toasts. |
| `app/` | Expo / React Native 0.88, Socket.IO client | Mobile UI with the same screens in a phone frame (also runs on web). |

Dose status (`pending`, `due`, `snoozed`, `taken`, `skipped`, `missed`) is computed from medicines + weekly schedule + logs. Reminders fire only while a client is connected.

**Problems blocking a live launch**

1. Every user shares one profile, one medicine list, and one history.
2. No authentication; anyone can read or overwrite everyone's data.
3. Data lives in one JSON file on one server — no backups, no scale, no persistence on Vercel.
4. Reminders arrive only when the tab/app is open.
5. API URL is hardcoded to `<host>:4000`; no production config.
6. No password reset, no notification preferences, no legal/privacy pages, no app-store build config.

Sample medicines, a seeded week of history, and demo-only controls (`demo:due`, `demo:reset`) have been removed. Every profile starts with zero medicines and zero history, and all records are user-created.

---

## 2. Goals

- **G1** Real accounts with private medicine data and dose history per user.
- **G2** Reminders that reach users when the app is closed: Web Push, email (Resend), SMS (Twilio).
- **G3** Production deployment on Vercel + managed Postgres (Neon), with the web app at a real URL.
- **G4** iOS and Android builds ready for App Store / Play Store submission via Expo EAS.
- **G5** Safe defaults for health data: hashed passwords, authenticated APIs, per-user isolation, no PHI in logs, account deletion.
- **G6** Keep the existing visual design and screen flow; users should not feel a redesign.
- **G7** Every new account starts empty — no sample medicines, no seeded history, no demo controls. Users create all of their own data.

**Non-goals (v1)**

- Clinician dashboards, caregiver multi-account management, pharmacy integrations, refill reminders.
- Insurance/HIPAA certification. We will follow data-minimization and security best practices, not claim compliance.
- Native watch apps, offline-first sync, or real-time collaboration.

---

## 3. Target architecture

```
                    ┌──────────────────────────── Vercel ────────────────────────────┐
Browser (PWA) ─────▶│  static web build (web/dist)  +  /api/* serverless Express     │
Expo app ──────────▶│  polling every 20s             function (Node runtime)        │
                    └───────────────┬───────────────────────────────┬────────────────┘
                                    │                               │
                         Neon Postgres (users, meds, logs)     Resend / Twilio /
                                    ▲                          Web Push (VAPID) /
                                    │                          Expo Push API
                    Vercel Cron ────┘  GET /api/cron/dispatch (every minute, Pro)
```

### Why not Socket.IO on Vercel

Vercel serverless functions cannot hold WebSocket connections. Options considered:

1. **Polling (chosen)** — clients fetch `/api/snapshot` every 20s and after every action. Reminder modals appear within 20s; push notifications cover the closed-app case. No extra infrastructure.
2. Host a separate Socket.IO server on Render/Railway — rejected: second platform, extra cost, more ops for little gain.
3. SSE via Vercel streaming — rejected: function duration limits and reconnect complexity.

### Reminder delivery

A secret-protected cron endpoint runs every minute:

- Computes each user's local date/time in their stored IANA timezone.
- Finds doses that are due and have no recorded outcome.
- Sends an **initial** notification per enabled channel, then a **follow-up** every `followUpMinutes`.
- Caps: push = initial + follow-ups; email = initial + 1 follow-up; SMS = initial + 1 follow-up (cost/spam guard).
- Writes a delivery row before sending (`UNIQUE`), so overlapping cron invocations cannot double-send.
- Cleans up dead push subscriptions (HTTP 404/410) and dead Expo tokens.

If the Vercel plan is Hobby (daily cron only), the same endpoint can be called by Upstash QStash, GitHub Actions, or any external scheduler every 1–5 minutes. Documented in `docs/DEPLOY.md`.

---

## 4. Data model (Postgres)

```sql
users
  id uuid pk default gen_random_uuid()
  email citext unique not null
  password_hash text not null
  name text not null
  age_group text not null check (age_group in ('18-29','30-44','45-59','60+'))
  timezone text not null default 'UTC'
  snooze_minutes int not null default 10
  follow_up_minutes int not null default 10
  notify_push boolean not null default true
  notify_email boolean not null default false
  notify_sms boolean not null default false
  phone_e164 text
  created_at timestamptz default now()

meds
  id uuid pk default gen_random_uuid()
  user_id uuid not null references users on delete cascade
  name text not null
  dosage text not null default '1 dose'
  form text not null default 'Tablet'
  food_relation text not null default 'none'
  instructions text not null default ''
  prescriber text not null default ''
  color text not null default '#147D73'
  times text[] not null            -- ['08:00','20:00']
  days int[] not null              -- 0=Sun … 6=Sat
  created_at timestamptz default now()

dose_logs
  id uuid pk
  user_id uuid not null references users on delete cascade
  med_id uuid not null references meds on delete cascade
  date date not null
  time text not null
  status text not null check (status in ('taken','skipped','snoozed'))
  acted_at timestamptz not null default now()
  snooze_until timestamptz
  unique (user_id, med_id, date, time)

push_subscriptions
  id uuid pk
  user_id uuid not null references users on delete cascade
  endpoint text unique not null
  p256dh text not null
  auth text not null
  created_at timestamptz default now()

device_tokens
  id uuid pk
  user_id uuid not null references users on delete cascade
  platform text not null check (platform in ('ios','android'))
  token text unique not null
  created_at timestamptz default now()

password_resets
  id uuid pk
  user_id uuid not null references users on delete cascade
  token_hash text not null
  expires_at timestamptz not null
  used_at timestamptz

reminder_deliveries
  id uuid pk
  user_id uuid not null references users on delete cascade
  med_id uuid not null references meds on delete cascade
  date date not null
  time text not null
  channel text not null check (channel in ('push','email','sms'))
  attempt int not null                 -- 0 = initial, 1.. = follow-ups
  sent_at timestamptz default now()
  unique (user_id, med_id, date, time, channel, attempt)
```

Doses are **computed**, not stored, so schedule edits take effect immediately. Snooze is a `dose_logs` row with `status='snoozed'` and `snooze_until`.

All user queries are scoped by `user_id` from the authenticated session. `ON DELETE CASCADE` makes account deletion complete.

---

## 5. API

Base: `/api`. JSON in/out. Errors: `{ "error": "message", "code": "MACHINE_CODE" }`.

### Auth
| Method | Path | Notes |
|---|---|---|
| POST | `/auth/register` | `{email, password, name, ageGroup, timezone}` → sets cookie, returns user. The account starts with no medicines and no history. |
| POST | `/auth/login` | `{email, password}` → cookie + user. |
| POST | `/auth/logout` | Clears cookie. |
| GET | `/auth/me` | Current user + settings. |
| POST | `/auth/forgot` | Sends reset email (always 200, no account enumeration). |
| POST | `/auth/reset` | `{token, password}`. |

### Data
| Method | Path | Notes |
|---|---|---|
| GET | `/snapshot` | Full client state: user, meds, today, 7-day days, next, stats, settings, notification state. |
| POST | `/meds` | Create medicine. |
| PUT | `/meds/:id` | Update (ownership enforced). |
| DELETE | `/meds/:id` | Delete medicine + its logs. |
| POST | `/doses/action` | `{key, action}` where key=`date|time|medId`. Actions: `taken`, `skipped`, `snooze`. |
| PATCH | `/settings` | Snooze/follow-up minutes, timezone, notification channels, phone. |
| POST | `/push/subscribe` | Web Push subscription object. |
| POST | `/push/unsubscribe` | `{endpoint}`. |
| POST | `/devices` | `{platform, token}` Expo push token. |
| DELETE | `/devices` | `{token}` on logout. |
| DELETE | `/account` | Deletes the user and all data. |
| GET | `/config/public` | VAPID public key, feature flags. |

### Ops
| Method | Path | Notes |
|---|---|---|
| GET | `/health` | Liveness + DB check. |
| GET/POST | `/cron/dispatch` | Requires `Authorization: Bearer $CRON_SECRET`. Runs reminder sweep. |

`snapshot` may also include `reminders` (plaintext-lite notification prefs) so Settings can render state without extra calls.

### Auth mechanics
- Passwords: `bcryptjs`, cost 12. Minimum 8 chars, max 72 bytes. Reject common/breached patterns later (out of scope v1).
- Sessions: signed JWT (`jose`, HS256, 30 days) in `dc_token` cookie (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`).
- Mobile: `Authorization: Bearer <jwt>` returned by register/login in addition to the cookie.
- State-changing requests authenticated by cookie must have an `Origin` matching `APP_ORIGIN` (CSRF defense); bearer requests are exempt.
- Rate limits: login/register/forgot limited per IP+email (DB-backed sliding counter; no external service required). 10 attempts / 15 min.
- Logout: clears cookie; mobile deletes its stored token. (Stateless JWT; no server-side revocation in v1 — documented risk, acceptable for 30-day sessions. `token_version` column can be added later.)

---

## 6. Reminder engine

Runs at `GET/POST /api/cron/dispatch` (also available locally as `npm run dispatch`).

For each user with at least one channel enabled:

1. Resolve `now` in the user's timezone; compute today's doses using the same rules as the current demo (grace 45 min, late 15 min are display-only; a dose stays `due` until acted on).
2. For each dose with `status='due'` (or snooze elapsed):
   - `minutesOverdue = now - dueAt`
   - `attempt = floor(minutesOverdue / followUpMinutes)` (0 = initial).
   - For each enabled channel, skip if `attempt` exceeds the channel cap or a delivery row exists.
   - Insert delivery row (unique) → send.
3. Channel content:
   - **Push (web + Expo):** title `Time for {med.name}`, body `{dosage} · {time}` plus food instruction. Tap opens the app at Today.
   - **Email (Resend):** simple branded HTML + text; one link to the app. Subject `Reminder: {med.name} {dosage}`.
   - **SMS (Twilio):** `DoseCare: Take {med.name} {dosage} ({time}). Open: {APP_ORIGIN}`. STOP handling is handled by Twilio; phone stored E.164.
4. Push while the app is open: the service worker still displays the notification; clients also poll, so the in-app modal remains the primary UX.

Web Push requires HTTPS and a user gesture to subscribe. iOS Safari supports it only for home-screen installed PWAs (16.4+); this is documented in Settings.

---

## 7. Clients

### Web (React + webpack → Vercel static)
- Replace Socket.IO with `fetch` polling (20s; immediate refresh after actions; pause when hidden, refresh on `visibilitychange`).
- New `Auth` screen: sign in / create account / forgot password, matching the current onboarding visual language. Name + age group captured at registration. No sample-data option; the account starts empty.
- Keep: Today, Schedule, Medicines, Medicine Details, History, Settings, DoseModal, Toasts.
- Store interface (`useStore`) stays mostly compatible so page components change minimally.
- Add Settings sections: notification channels (Enable browser notifications, email toggle, SMS phone), timezone, sign out, delete account.
- Add `public/sw.js` + `public/manifest.webmanifest`: installable PWA, icon, theme color, standalone display.
- Add Privacy and Terms pages (static routes) linked from onboarding/settings. Content: data collected, reminder limitations, not-medical-advice, deletion.
- No demo controls, test reminders, or reset actions. Every medicine, schedule, and history entry is user-created.

### Mobile (Expo / React Native → EAS)
- Replace Socket.IO with the same REST client; token stored with `expo-secure-store`.
- Auth screen (sign in / register / forgot), then existing Home/Schedule/History/Medicines/Profile.
- Push: `expo-notifications` + `expo-device`; register Expo push token on login; Android notification channel `medications` with high importance; tap deep-links to Home.
- Poll every 20s while foregrounded (AppState), refresh on resume.
- Profile: notification prefs, sign out, delete account, privacy/terms links.
- `app.json`: add notification plugin, `android.package`, `ios.bundleIdentifier`, EAS project id placeholder. Add `eas.json` with development/preview/production profiles.
- Keep the web-target phone frame for previewing; production store builds use the native layout.

### Shared client behavior
- After login/register, load snapshot; show Boot screen with real connection guidance.
- Any `401` clears the session and returns to sign-in.
- Dose modal: opened by due queue (poll-derived) or by tapping a dose. Records actions through the API and refetches.

---

## 8. Security & privacy

- HTTPS only (Vercel). HSTS. Strict CORS: only `APP_ORIGIN` for browser requests; mobile bearer unaffected.
- Security headers via middleware (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY`, CSP for the static app).
- Passwords hashed with bcrypt cost 12; never logged. Emails normalized lowercase.
- No medication names/dosages in server logs or error messages. Request logging excludes bodies.
- JWT secret, DB URL, VAPID keys, Resend/Twilio credentials only in env vars. `.env` ignored.
- Account deletion endpoint cascades all data.
- Privacy policy states: data is used solely to deliver reminders; no ad tracking; no third-party analytics in v1.
- Medical disclaimer: DoseCare does not provide medical advice; users follow their prescriber's instructions.

---

## 9. Deployment

### Vercel project
- Framework: static build from `web/` + serverless function at `api/index.js` importing the Express app.
- Build: `npm run build --prefix web`; output `web/dist`; root `npm install` includes server deps.
- `vercel.json`: rewrites `/api/(.*)` → function; SPA fallback; cron `*/1 * * * *` → `/api/cron/dispatch` (Pro).
- Env vars: `DATABASE_URL`, `JWT_SECRET`, `APP_ORIGIN`, `CRON_SECRET`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `RESEND_API_KEY`, `EMAIL_FROM`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`.
- Neon Postgres (free tier) with `sslmode=require`; schema applied via `npm run db:init`.

### App stores (requires your accounts)
- Expo account + `eas init` to obtain `projectId`; Apple Developer ($99/yr) and Google Play ($25 one-time) accounts; app icons/screenshots (icons exist in `app/assets`); privacy policy URL; medical-device/health declarations in store listings.
- EAS builds: `eas build -p ios --profile production`, `eas build -p android --profile production`, then `eas submit`.
- Apple review may require a demo account and justification for health data use; prepare answers.

### Local development
- `npm run install:all`, copy `.env.example` to `.env`, `npm run db:init`, `npm run dev` (API on 4000, web on 3001).
- No local Postgres required if `DATABASE_URL` points at Neon.

---

## 10. Phased delivery

| Phase | Deliverable | Gate |
|---|---|---|
| 1 | Schema + migrations + auth API + per-user data API | Register/login, isolated data verified |
| 2 | Web client: REST polling, auth UI, settings, PWA, privacy pages | Web builds and full flow works against API |
| 3 | Reminder engine + Web Push + Resend email + Twilio SMS + cron | Dispatch sends each channel once per attempt |
| 4 | Mobile client: REST, auth, secure token, Expo push, EAS config | Expo app runs against production API |
| 5 | Deploy configs, docs, hardening, smoke test | `docs/DEPLOY.md` complete; live URL healthy |

Acceptance criteria: a new account starts with zero medicines and zero history; two different accounts never see each other's data; a due dose produces one push/email/SMS per attempt; actions reflect in the UI within 20s; account deletion removes all rows; `npm run build` and typechecks pass; app boots at the production URL.

---

## 11. What only you can provide

1. Neon database URL (or approve creating one under your account).
2. Vercel project + env vars (or approve deploy steps).
3. Resend API key + verified sender domain/email.
4. Twilio account SID, auth token, and a sending number (SMS has per-message cost).
5. Expo account, EAS `projectId`, Apple Developer and Google Play accounts for store submission.
6. Final app name, support email, privacy-policy contact, and target store listings.

---

## 12. Risks / decisions to confirm

- **Polling instead of live sockets** — reminders in an open tab can lag up to 20s. Push covers closed apps. Acceptable?
- **Vercel Cron minute cadence requires Pro**; otherwise an external scheduler is needed.
- **iOS web push** requires adding the site to the home screen; native app push is the reliable iOS path.
- **SMS costs money per message** and delivery varies by carrier; email/push are free at our volume.
- **Store review** is outside engineering control; plan for 1–2 weeks and possible health-data questions.
- **No email verification in v1** — a user can register with someone else's email. Reset emails still go to that address. Add verification in v1.1 if needed.
