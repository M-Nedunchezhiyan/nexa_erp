---
description: Show Frappe Docker logs. Usage: /logs [lines] — default 50 lines
---

Show the last $ARGUMENTS lines (default: 50) of Frappe Docker container logs:

```bash
docker compose -f /home/finstein-emp/Documents/erp-project/frappe_docker/.devcontainer/docker-compose.yml logs --tail=${ARGUMENTS:-50}
```

Highlight any ERROR or WARNING lines found.
