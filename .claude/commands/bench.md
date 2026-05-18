---
description: Run any bench command inside the Frappe Docker container. Usage: /bench <command args>
---

Run the following bench command inside the Frappe Docker dev container and show the output:

```bash
docker compose -f /home/finstein-emp/Documents/erp-project/frappe_docker/.devcontainer/docker-compose.yml exec frappe bash -c "cd /workspace/development/frappe-bench && bench $ARGUMENTS"
```

Report success or any errors clearly.
