---
description: Scaffold a complete React page with frappe-react-sdk + shadcn/ui. Usage: /react-page <PageName> <DoctypeName> "<comma-separated fields to show>"
---

Create `frappe_docker/development/frappe-bench/apps/nexa_erp/nexa_erp/frontend/src/pages/$ARGUMENTS[0].tsx`:

- **DocType**: `$ARGUMENTS[1]`
- **Fields to display**: $ARGUMENTS[2]

The page must include:
1. **TypeScript interface** for the DocType data shape
2. **`useFrappeGetDocList`** hook to fetch list data with specified fields
3. **Loading state** using shadcn/ui `Skeleton` component
4. **Error state** using shadcn/ui `Alert`
5. **shadcn/ui `Table`** to display the data with sortable columns
6. **`PageHeader` component** with page title and a "New" button
7. **`useFrappeCreateDoc`** + shadcn/ui `Dialog` form for creating new records
8. **`useFrappeDeleteDoc`** with shadcn/ui `AlertDialog` for delete confirmation
9. Tailwind layout: `p-6 space-y-4`

Use `frappe-react-sdk` hooks only — no direct fetch/axios calls.
