---
description: Run bench migrate in the Frappe Docker container to apply DocType changes
---

Run bench migrate to apply all pending DocType changes:

```bash
docker compose -f /home/finstein-emp/Documents/erp-project/frappe_docker/.devcontainer/docker-compose.yml exec frappe bash -c "cd /workspace/development/frappe-bench && bench --site development.localhost migrate"
```

Report success or errors.
