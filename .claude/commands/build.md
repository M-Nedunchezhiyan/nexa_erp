---
description: Run bench build to compile public CSS/JS assets inside Docker
---

Build all public assets (CSS/JS) for the Frappe app:

```bash
docker compose -f /home/finstein-emp/Documents/erp-project/frappe_docker/.devcontainer/docker-compose.yml exec frappe bash -c "cd /workspace/development/frappe-bench && bench build --app nexa_erp"
```

Report success or errors. Remind to hard-refresh the browser after build.
