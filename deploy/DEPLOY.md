# Deploy on a VPS

Only Caddy listens on the internet (80 and 443). PocketBase and the API are reachable inside the Docker network only; PocketBase is also bound to `127.0.0.1:8090` for the SSH tunnel.

## 1. Server

- Ubuntu with Docker + the compose plugin. Point the domain's A record at the server.
- Firewall: allow 22, 80, 443 (tcp) and 443 (udp), deny the rest.
  `ufw default deny incoming && ufw allow 22/tcp && ufw allow 80/tcp && ufw allow 443 && ufw enable`
- SSH: keys only (`PasswordAuthentication no`, `PermitRootLogin no` in `/etc/ssh/sshd_config`).
- `unattended-upgrades` for security patches.
- Docker publishes ports itself and skips `ufw`. That is why the compose file binds PocketBase to `127.0.0.1`; never write a bare `ports: ["8090:8090"]`.

## 2. Config

Create `.env.prod` in the repo root (it is gitignored):

```
PB_VERSION=0.40.6
DOMAIN=quiz.example.com
WEB_ORIGIN=https://quiz.example.com
VITE_GOOGLE_CLIENT_ID=...        # baked into the web build, rebuild after changing
GOOGLE_CLIENT_ID=...             # same value
VITE_CONTACT_EMAIL=...          # overrides info@roundpicks.com in the "For clubs" mailto links; baked into the build, rebuild caddy after changing
PB_SUPERUSER_EMAIL=...
PB_SUPERUSER_PASSWORD=...        # long and random
SIGNUP_TOKEN_SECRET=...          # openssl rand -hex 32
GEMINI_API_KEY=...
```

`WEB_ORIGIN` is also the site that the emails of PocketBase link to: the compose file hands it to PocketBase as `WEB_URL`, and the migration that writes the "reset your password" email of managers (`/admin/reset-password`) reads it when it is applied, so set it before PocketBase starts with that migration. If the site's address changes later, fix the link in the PocketBase admin (Collections > managers > Options > Mail templates).

In Google Cloud Console add `https://quiz.example.com` to Authorized JavaScript origins.

## 3. First start

```
dc="docker compose --env-file .env.prod -f docker-compose.prod.yml"
$dc up -d --build pocketbase
$dc exec pocketbase /pb/pocketbase superuser create EMAIL PASSWORD --dir=/pb_data
$dc up -d --build
```

Migrations run when PocketBase starts. Caddy gets the HTTPS certificate on the first request to the domain.

## 4. PocketBase admin (SSH tunnel)

```
ssh -L 8090:127.0.0.1:8090 user@server
```

Then open http://localhost:8090/_/ on your computer. Set up SMTP there (Settings > Mail): sign-up emails and the password reset emails of managers go through it.

## 5. Update

```
git pull
$dc build --pull
$dc up -d
$dc restart pocketbase   # only when pocketbase/pb_migrations changed and up -d did not recreate it; migrations run at start
```

`up -d` recreates the containers whose image or compose settings changed. Run it before `restart`: `restart` keeps the old environment of PocketBase, and a migration that reads `WEB_URL` would write the wrong site into the emails. The API restart takes a few seconds; the phones and the big screen reconnect by themselves and get the state again, but the answers of the question open at that moment are lost (each closed question's answers are saved), so avoid updating during a live game. Pin new base image versions in the Dockerfiles when you bump them (`caddy:2.11-alpine`, `node:22-alpine`).

## 6. Check from outside

On the server: `ss -tlnp` must show only 22, 80 and 443 on `0.0.0.0` / `[::]`, and 8090 on `127.0.0.1`.
From another machine (also over IPv6 if the server has it): `nmap -Pn -p- <server-ip>` must list only 22, 80, 443.

## 7. Backup

All data is in the `pb_data` volume (`<project>_pb_data`). Stop PocketBase or use its backup feature (admin > Settings > Backups), and copy the archive off the server:

```
$dc stop pocketbase
docker run --rm -v <project>_pb_data:/d -v "$PWD":/b alpine tar czf /b/pb_data.tgz -C /d .
$dc start pocketbase
```

## Notes

- The API runs the games in memory (scores, the open question's answers) and pushes them over Socket.IO (`/api/socket.io`, through Caddy's `reverse_proxy` like the rest of `/api`), so run exactly one `api` container.
- Migration `1796400000_raise_batch_limits.js` lets a batch hold 500 requests (a question's answers are saved in batches): restart PocketBase after the deploy that adds it.
- No Content-Security-Policy is set yet (Google sign-in needs allowances); add one before real users.
- Not covered: monitoring, log rotation, automatic backups.
