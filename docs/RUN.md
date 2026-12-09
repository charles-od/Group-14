# Running DoseCare on your phone (Expo Go)

## The one rule

Expo must be started from the **`app/`** folder. Starting it from the repository root fails with:

```
Unable to resolve module ../../App from node_modules/expo/AppEntry.js
```

That happens because the root has no `App.tsx`. The app lives in `app/App.tsx`.

Never install `expo`, `react`, or `react-native` in the repository root, and never run `npx expo start`
there. Doing so recreates the broken server above. All mobile packages belong in `app/package.json`.
Use `npm start` from the repository root instead.

## Start everything

From the repository root (`E:\DoesCare\Group-14`):

```bash
npm run install:all   # first time only
npm start             # starts the API (port 4000) + Expo (port 8081)
```

`npm start` is an alias for `npm run dev:mobile`.

Equivalent without the API:

```bash
npm run mobile        # Expo only
npm run dev:api       # API only, in another terminal
```

Then open **Expo Go** on the phone:

- Android: scan the QR code in the terminal.
- iOS: scan the QR code with the Camera app, then tap the Expo Go banner.

The phone and the computer must be on the **same Wi-Fi network**.

## If Expo Go shows "Could not connect" / times out

1. Allow Node through Windows Defender for private networks (the rules are already present on this machine):
   ```powershell
   # Run in an elevated PowerShell if the prompt never appeared
   New-NetFirewallRule -DisplayName "Node Metro 8081" -Direction Inbound -Protocol TCP -LocalPort 8081 -Profile Private -Action Allow
   New-NetFirewallRule -DisplayName "Node API 4000" -Direction Inbound -Protocol TCP -LocalPort 4000 -Profile Private -Action Allow
   ```
2. Disable any VPN on the phone or computer; VPNs often block LAN traffic.
3. Some routers enable "AP/client isolation" which blocks phone-to-PC traffic. Turn it off or use a phone hotspot with the computer joined to it.
4. Use tunnel mode (works over the internet, no LAN required):
   ```bash
   npm run mobile:tunnel
   ```

## If Expo Go keeps showing the old error

Expo Go remembers the last project URL. If Expo was ever started at the repo root, the phone may keep
reconnecting to that broken server (usually port 8081) even after the root Expo package is removed.
Close that project inside Expo Go and open the URL printed by the **current** terminal, for example:

```
exp://192.168.0.136:8082
```

On Expo Go, use **Enter URL manually** if you cannot see the QR. The port in the URL must match the
port printed by the running `expo start` command.

## Tunnel mode caveat (API URL)

A tunnel exposes Metro, not the API on port 4000. Create `app/.env` with your computer's LAN IP:

```
EXPO_PUBLIC_API_URL=http://192.168.0.136:4000
```

Find the IP with `ipconfig` (Wi-Fi → IPv4 Address). Restart Expo after changing `.env`.
The app also supports this variable for production builds:

```
EXPO_PUBLIC_API_URL=https://your-api-domain.example.com
```

Without the variable, the app derives the API host from Metro's `hostUri` and uses port 4000.

## Versions

- Expo SDK 58 (project) — the Expo Go build from the App Store / Play Store must support SDK 58.
- Expo Go shows the SDK it supports on its home screen. If it is older, update Expo Go.
- `npx expo-doctor` in `app/` passes 20/20 checks after adding `expo-font`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | API + web app (browser) |
| `npm run dev:mobile` | API + Expo Go (phones) |
| `npm run mobile` | Expo Go only |
| `npm run mobile:tunnel` | Expo Go over the internet (no LAN) |
| `npm run dev:api` | API only |
| `npm run dev:mobile:web` | API + Expo web preview (browser) |

## Note on production

The backend still uses one shared JSON workspace with no accounts. Production accounts, Postgres, push/email/SMS reminders, and store builds are specified in [SPEC.md](./SPEC.md) and not implemented yet. New profiles start empty: medicines, schedules, and history are created only by users.
