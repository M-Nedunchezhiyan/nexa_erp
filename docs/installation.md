# Installation Guide

This guide walks you through setting up a complete NexaERP development environment using Docker and the official Frappe devcontainer. Estimated time: 30–45 minutes on a fast internet connection.

---

## Prerequisites

Before you begin, make sure the following are installed and working on your machine.

### Docker 20+ and Docker Compose v2+

```bash
docker --version        # Docker version 20.x.x or higher
docker compose version  # Docker Compose version v2.x.x or higher
```

Docker Desktop for Mac and Windows includes both. On Linux, install Docker Engine and the Compose plugin separately via your package manager. Add your user to the `docker` group so you never need `sudo`:

```bash
sudo usermod -aG docker $USER
newgrp docker
```

### Git 2.30+

```bash
git --version  # git version 2.30.x or higher
```

### Node.js 18+ with Yarn (for frontend development)

```bash
node --version  # v18.x.x or higher
npm install -g yarn
yarn --version  # 1.22.x or higher
```

Node.js is only needed on your host machine if you want to run the React development server outside of Docker. The Frappe backend runs entirely inside Docker.

### Hardware

- **RAM**: 8 GB minimum recommended (MariaDB + Redis + Frappe workers use ~2–3 GB)
- **Disk**: 10 GB free space for Docker images and the bench directory
- **CPU**: Any modern dual-core processor

---

## Step 1: Clone frappe_docker

Frappe provides an official Docker setup that includes a pre-configured development container with Python, Node.js, MariaDB, and Redis wired together.

```bash
git clone https://github.com/frappe/frappe_docker
cd frappe_docker
cp -R devcontainer-example .devcontainer
```

The `.devcontainer` directory contains the Docker Compose file and VS Code devcontainer configuration. Copying from the example directory gives you an editable copy you can customize without affecting the upstream template.

---

## Step 2: Configure ERPNext Version

Open `development/apps.json` (inside the cloned `frappe_docker` directory) and make sure it references version-15:

```json
[
  {
    "url": "https://github.com/frappe/erpnext",
    "branch": "version-15"
  }
]
```

If the file already exists with a different branch value, update it now. This file is read by `bench get-app` commands later to know which branch to check out.

---

## Step 3: Start Docker Containers

Start the four services defined in the devcontainer Compose file: `frappe` (the main app container), `mariadb`, `redis-cache`, and `redis-queue`.

```bash
docker compose -f .devcontainer/docker-compose.yml up -d
```

The first run pulls images from Docker Hub — expect 3–8 minutes depending on your connection. After that, verify all four containers are running:

```bash
docker compose -f .devcontainer/docker-compose.yml ps
```

Expected output shows four services with status `Up` or `running`:

```
NAME                        STATUS
frappe_docker-frappe-1      running
frappe_docker-mariadb-1     running
frappe_docker-redis-cache-1 running
frappe_docker-redis-queue-1 running
```

If any container shows `Exit` or `Restarting`, check its logs:

```bash
docker compose -f .devcontainer/docker-compose.yml logs mariadb
```

---

## Step 4: Initialize Frappe Bench (Inside Container)

Open a shell inside the Frappe container:

```bash
docker compose -f .devcontainer/docker-compose.yml exec frappe bash
```

You are now inside the container. Your prompt will change — all commands below run inside the container unless otherwise noted.

Initialize a new Frappe bench in the shared workspace directory:

```bash
cd /workspace/development
bench init \
  --skip-redis-config-generation \
  --frappe-branch version-15 \
  frappe-bench
```

`--skip-redis-config-generation` tells bench not to write its own Redis config because the devcontainer already has Redis running on the expected ports. This takes 3–5 minutes — bench clones the Frappe framework repository and installs Python dependencies.

---

## Step 5: Get ERPNext and Create a Site

```bash
cd /workspace/development/frappe-bench
bench get-app --branch version-15 erpnext
```

This clones the ERPNext repository into `apps/erpnext` and installs its Python dependencies (~2–4 minutes).

Now create a development site:

```bash
bench new-site development.localhost \
  --install-app erpnext \
  --db-root-password 123 \
  --admin-password admin
```

- `development.localhost` is the site name. Frappe is multi-tenant; the site name doubles as the hostname it responds to.
- `--db-root-password 123` matches the MariaDB root password set in the devcontainer configuration.
- `--admin-password admin` sets the Frappe Administrator account password.

This step creates the MariaDB database, runs all migrations, and installs the ERPNext app (~3–5 minutes).

Enable developer mode and disable CSRF checks (safe for local development only):

```bash
bench --site development.localhost set-config developer_mode 1
bench --site development.localhost set-config ignore_csrf 1
```

Developer mode enables auto-reloading of Python files and the DocType editor in the Frappe desk UI. `ignore_csrf 1` allows the React frontend's API calls from a different origin (localhost:8080) to work without CSRF token handling during development.

---

## Step 6: Clone and Install NexaERP

Still inside the Frappe container, inside the bench directory:

```bash
cd /workspace/development/frappe-bench
git clone https://github.com/YOUR_USERNAME/nexa_erp.git apps/nexa_erp
bench --site development.localhost install-app nexa_erp
bench --site development.localhost migrate
```

Replace `YOUR_USERNAME` with your actual GitHub username or the organization that hosts the repository.

`bench install-app` registers the app with the site and runs its `after_install` hooks. `bench migrate` runs any pending database patches and creates all DocType tables defined in the `nexa_erp` app.

You can verify the app was installed:

```bash
bench --site development.localhost list-apps
```

Expected output includes `frappe`, `erpnext`, and `nexa_erp`.

---

## Step 7: Start the Development Server

```bash
bench start
```

This starts five processes managed by Honcho:
- `web`: The Frappe/Gunicorn web server on port 8000
- `worker_short`, `worker_long`, `worker_default`: Background job workers
- `schedule`: The scheduler for periodic tasks

Access the application at **http://development.localhost:8000** (or **http://localhost:8000** if you have not added the `development.localhost` hostname to your `/etc/hosts`).

Log in with:
- **Username**: `Administrator`
- **Password**: `admin`

To add the hostname on your host machine (outside the container), run:

```bash
echo "127.0.0.1  development.localhost" | sudo tee -a /etc/hosts
```

---

## Step 8: Frontend Setup

The React frontend is a Vite application that runs separately from the Frappe server. Run these commands on your **host machine** (not inside the container):

```bash
cd apps/nexa_erp/nexa_erp/frontend
yarn install
yarn dev
```

Vite starts a development server at **http://localhost:8080**. It proxies all `/api` requests to the Frappe server at `http://localhost:8000`, so the frontend and backend communicate seamlessly.

The `vite.config.ts` already includes the proxy configuration:

```typescript
server: {
  port: 8080,
  proxy: {
    '/api': 'http://localhost:8000',
  },
}
```

Hot Module Replacement (HMR) is enabled — changes to `.tsx` files appear in the browser instantly without a page reload.

---

## Verify Installation

Once all steps are complete, confirm the following:

1. **Backend**: Open http://localhost:8000 — you see the Frappe login screen.
2. **Login**: Log in as `Administrator` / `admin` — you are taken to the Frappe desk.
3. **NexaERP in desk**: In the Frappe desk search bar, type `Nexa Employee` — the DocType form should open.
4. **React frontend**: Open http://localhost:8080 — the NexaERP React dashboard loads with six KPI cards.
5. **API call**: Open http://localhost:8000/api/method/nexa_erp.api.dashboard.get_dashboard_stats while logged in — you receive a JSON response with numeric values.
6. **DocTypes installed**: In the Frappe desk, go to DocType List and filter by module `Nexa HR` — you see Nexa Employee, Nexa Department, Nexa Attendance, Nexa Leave Application.

---

## Troubleshooting

### Port 8000 already in use

Another process is using port 8000 (possibly another Frappe bench or a local web server). Either stop that process or change the bench port:

```bash
bench config set-common-config -c webserver_port 8001
bench start
```

Then access the app at http://localhost:8001 and update the Vite proxy in `vite.config.ts` accordingly.

### MariaDB connection refused

The `mariadb` container may not be ready when `bench new-site` runs. Wait 30 seconds and try again. You can check MariaDB readiness:

```bash
docker compose -f .devcontainer/docker-compose.yml exec mariadb \
  mysqladmin -uroot -p123 status
```

If it outputs `Uptime: ...`, MariaDB is ready.

### Redis connection errors on bench start

If you see `redis.exceptions.ConnectionError` in the bench start output, the Redis containers may have restarted. From your host machine:

```bash
docker compose -f .devcontainer/docker-compose.yml restart redis-cache redis-queue
```

Then retry `bench start` inside the container.

### bench migrate fails with "Table already exists"

This can happen if a previous failed migration left the database in a partial state. Run:

```bash
bench --site development.localhost migrate --skip-failing
```

Then run `bench --site development.localhost migrate` again to apply remaining patches.

### React frontend shows "Network Error" on all API calls

This means Frappe is not running or the proxy is misconfigured. Verify:
- `bench start` is running inside the container.
- `vite.config.ts` proxy target is `http://localhost:8000`.
- The site has `ignore_csrf` set to `1`.

### yarn install fails with permission errors

On Linux, this can happen when the `node_modules` directory was previously created inside the Docker container with a different UID. Delete and reinstall:

```bash
rm -rf node_modules
yarn install
```

### "App not found" when installing nexa_erp

Make sure you cloned into `apps/nexa_erp` (not `apps/NexaERP` or any other case variant). Frappe derives the app name from the directory name, and it must match the `app_name` value in `hooks.py` exactly.
