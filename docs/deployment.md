# Deployment Guide

This guide covers two deployment paths for NexaERP: Frappe Cloud (the recommended option for most teams) and a self-hosted VPS setup for teams that need full infrastructure control.

---

## Option 1: Frappe Cloud (Recommended)

Frappe Cloud is the managed hosting platform built by the Frappe team for Frappe and ERPNext applications. It handles MariaDB, Redis, backups, SSL certificates, and zero-downtime deployments for you. A 14-day free trial is available with no credit card required.

### Step 1: Push nexa_erp to GitHub

Before you can deploy to Frappe Cloud, the app must be in a public (or private, with access granted) GitHub repository.

If you have not already done this, initialize the repository from the app directory:

```bash
cd /workspace/development/frappe-bench/apps/nexa_erp
git init
git add .
git commit -m "Initial NexaERP release v1.0.0"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/nexa_erp.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username or organization name. The repository name should be `nexa_erp` (lowercase, underscores) to match the Frappe app name.

Ensure `pyproject.toml` is committed and valid. Frappe Cloud reads it to determine Python version requirements and app metadata:

```toml
[build-system]
requires = ["flit_core >=3.2,<4"]
build-backend = "flit_core.buildapi"

[project]
name = "nexa_erp"
authors = [{name = "NexaERP", email = "admin@nexaerp.com"}]
description = "NexaERP — Universal Business Management Platform"
requires-python = ">=3.10"
readme = "README.md"
dynamic = ["version"]

[project.urls]
"Homepage" = "https://nexaerp.com"
```

### Step 2: Sign Up for Frappe Cloud

Go to **https://frappecloud.com** and click **Get Started Free**. Create an account using your email or GitHub login. You receive a 14-day free trial with one bench and one site at no cost.

### Step 3: Create a New Bench

In the Frappe Cloud dashboard:

1. Click **New Bench**.
2. Choose **ERPNext** as the bench type.
3. Select **Version 15** from the version dropdown.
4. Choose a server region (pick the one closest to your users).
5. Click **Create Bench**.

Frappe Cloud provisions the bench in 3–5 minutes. You will see it appear in your dashboard with a status indicator.

### Step 4: Add the NexaERP App

Once the bench is ready:

1. Click on the bench name to open its detail page.
2. Click **Apps** → **Add App**.
3. Select **GitHub** as the source.
4. Enter the repository URL: `https://github.com/YOUR_USERNAME/nexa_erp`
5. Enter the branch: `main`
6. Click **Add App**.

Frappe Cloud clones the repository, installs Python dependencies from `pyproject.toml`, and registers the app with the bench. If your repository is private, you will be prompted to authorize Frappe Cloud as a GitHub OAuth app or install the Frappe Cloud GitHub App on your repository.

### Step 5: Create a Site

1. From the bench detail page, click **Sites** → **New Site**.
2. Choose a subdomain: `yourcompany.frappe.cloud`
3. Under **Apps to Install**, check **ERPNext** and **nexa_erp**.
4. Click **Create Site**.

Site creation runs `bench new-site` with `bench migrate` on Frappe Cloud's infrastructure. This takes 5–10 minutes. You can watch the progress in the activity log.

### Step 6: Access Your Site

Once the site status shows **Active**, click the site URL or navigate to:

```
https://yourcompany.frappe.cloud
```

Log in with the credentials you set during site creation (or the defaults shown in the site overview panel if you did not customize them).

### Step 7: Post-Deployment Configuration

After first login, complete these steps:

**Set a strong admin password:**
- Go to Settings → Users → Administrator → Change Password
- Use a minimum 16-character password with mixed case, numbers, and symbols

**Configure SMTP for outgoing email:**
- Go to Settings → Email Accounts → New
- Add your SMTP server credentials (Gmail, SendGrid, Mailgun, etc.)
- This enables password reset emails and leave/expense approval notifications

**Configure a custom domain (optional):**
- In Frappe Cloud, go to your site → Domains → Add Domain
- Enter your domain (e.g., `erp.yourcompany.com`)
- Add a CNAME record at your DNS provider pointing to the Frappe Cloud hostname shown
- Frappe Cloud automatically provisions an SSL certificate via Let's Encrypt

**Set system settings:**
- Log in to the Frappe desk (https://yourcompany.frappe.cloud/app)
- Search for "System Settings" and configure your timezone, currency, country, and date format

---

## GitHub Repository Setup (Reference)

For a clean production repository, use this commit structure:

```bash
# Tag the initial release
git tag -a v1.0.0 -m "NexaERP v1.0.0 — initial release"
git push origin v1.0.0

# For subsequent releases
git add .
git commit -m "feat: add performance review module"
git tag -a v1.1.0 -m "NexaERP v1.1.0"
git push origin main --tags
```

Frappe Cloud can be configured to auto-deploy when you push to `main`, or you can trigger deploys manually from the dashboard.

Recommended `.gitignore` additions for a Frappe app repository:

```
__pycache__/
*.pyc
*.pyo
.DS_Store
node_modules/
dist/
.env
*.egg-info/
```

---

## Option 2: Self-Hosted (VPS)

For teams that need to keep data on their own infrastructure, NexaERP can be deployed to any Ubuntu 22.04 LTS server. This approach requires more ongoing maintenance but gives you full control over backups, networking, and data residency.

### Server Requirements

- **OS**: Ubuntu 22.04 LTS (64-bit)
- **RAM**: 4 GB minimum, 8 GB recommended
- **Disk**: 40 GB SSD minimum
- **CPU**: 2 vCPUs minimum
- **Inbound ports**: 22 (SSH), 80 (HTTP), 443 (HTTPS)

Popular VPS providers: DigitalOcean, Hetzner, Linode (Akamai), AWS EC2, Google Cloud.

### Deploy Using Frappe's Easy Install Script

Frappe maintains an official easy-install script that sets up a production Frappe/ERPNext environment on a fresh Ubuntu 22.04 server, including Nginx, Supervisor, MariaDB, Redis, and SSL.

SSH into your server as root or a sudo user, then run:

```bash
# Download the easy install script
wget https://raw.githubusercontent.com/frappe/bench/develop/easy-install.py

# Run the installer
# Replace the variables with your actual values
python3 easy-install.py deploy \
  --email admin@yourcompany.com \
  --sitename erp.yourcompany.com \
  --app erpnext
```

The script takes 10–20 minutes and sets up a complete production environment. After it completes, your ERPNext instance is running at https://erp.yourcompany.com (the script handles SSL via Let's Encrypt).

### Add NexaERP to the Self-Hosted Instance

After the easy-install script completes, add NexaERP:

```bash
# Switch to the frappe user created by easy-install
sudo -u frappe bash

# Navigate to the bench directory (typically ~/frappe-bench)
cd ~/frappe-bench

# Clone NexaERP
bench get-app https://github.com/YOUR_USERNAME/nexa_erp.git --branch main

# Install on the site
bench --site erp.yourcompany.com install-app nexa_erp
bench --site erp.yourcompany.com migrate

# Restart all services
bench restart
```

### Firewall Configuration

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

Do not expose MariaDB (3306) or Redis (6379) to the internet — they should only be accessible from localhost.

---

## Environment Variables

These settings should be configured after deploying to any environment.

| Setting | How to Set | Notes |
|---|---|---|
| Admin password | Frappe desk → Users → Administrator | Change the default immediately |
| SMTP server | Frappe desk → Email Account | Required for email notifications |
| System timezone | Frappe desk → System Settings | Affects date/time display and scheduler |
| Default currency | Frappe desk → System Settings | Shown in all amount fields |
| Backup schedule | Frappe Cloud dashboard / bench cron | See Backup section below |

For self-hosted deployments, Frappe reads environment variables from `sites/common_site_config.json`. Add custom values:

```json
{
  "db_host": "localhost",
  "redis_cache": "redis://localhost:13000",
  "redis_queue": "redis://localhost:11000",
  "redis_socketio": "redis://localhost:12000",
  "mail_server": "smtp.sendgrid.net",
  "mail_port": 587,
  "mail_login": "apikey",
  "mail_password": "YOUR_SENDGRID_API_KEY",
  "use_ssl": "1"
}
```

---

## Upgrading

### On Frappe Cloud

Frappe Cloud handles upgrades in two ways:

**Auto-deploy on push** (recommended for `main` branch):
1. Push your changes to the `main` branch on GitHub.
2. In the Frappe Cloud bench dashboard, go to **Apps** → **nexa_erp** → **Deploy**.
3. Frappe Cloud pulls the latest code, runs `pip install`, and runs `bench migrate` automatically.
4. Zero downtime: Frappe Cloud uses a rolling restart strategy.

**Manual deploy**:
1. In the Frappe Cloud bench dashboard, click **Deploy** on your bench.
2. Review the changes (commit diff is shown).
3. Click **Confirm Deploy**.

### On Self-Hosted

```bash
# Switch to frappe user
sudo -u frappe bash
cd ~/frappe-bench

# Pull latest code
cd apps/nexa_erp
git pull origin main
cd ../..

# Run migrations and restart
bench --site erp.yourcompany.com migrate
bench build --app nexa_erp
bench restart
```

If a migration fails, check the migration log:

```bash
bench --site erp.yourcompany.com migrate --verbose 2>&1 | tee /tmp/migration.log
```

---

## Backup

### Frappe Cloud (Automatic)

Frappe Cloud automatically backs up all sites daily. Backups include the MariaDB database dump and the `private/files` directory. Backups are retained for 30 days.

To download a backup:
1. In the Frappe Cloud site dashboard, click **Backups**.
2. Select a backup from the list.
3. Click **Download** for the database file or files archive.

To trigger a manual backup:

```bash
# Via the Frappe Cloud dashboard: Site → Actions → Take Backup
# Or via bench if you have SSH access to the server
bench --site yoursite.frappe.cloud backup --with-files
```

### Self-Hosted (Manual)

Set up a daily cron job for backups:

```bash
# Run as the frappe user
crontab -e

# Add this line to run a backup every day at 2 AM
0 2 * * * cd ~/frappe-bench && bench --site erp.yourcompany.com backup --with-files --compress
```

Backups are stored in `~/frappe-bench/sites/erp.yourcompany.com/private/backups/`. Copy them to offsite storage (S3, Backblaze B2, etc.) with a script like:

```bash
# Example: sync to S3 after backup
aws s3 sync ~/frappe-bench/sites/erp.yourcompany.com/private/backups/ \
  s3://your-backup-bucket/nexa-erp-backups/ \
  --delete
```

### Restore from Backup

```bash
bench --site erp.yourcompany.com restore \
  /path/to/backup/20240101_020000-erp_yourcompany_com-database.sql.gz \
  --with-private-files /path/to/backup/20240101_020000-erp_yourcompany_com-private-files.tar
```
