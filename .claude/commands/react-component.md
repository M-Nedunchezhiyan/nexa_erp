---
description: Scaffold a reusable React component with TypeScript + shadcn/ui. Usage: /react-component <ComponentName> "<purpose description>"
---

Create `frappe_docker/development/frappe-bench/apps/nexa_erp/nexa_erp/frontend/src/components/$ARGUMENTS[0].tsx`:

- **Purpose**: $ARGUMENTS[1]

Requirements:
- TypeScript `interface` for all props (no implicit `any`)
- Use **shadcn/ui** primitives only (no custom CSS beyond Tailwind)
- Tailwind CSS utility classes for styling
- Both default export and named export
- JSDoc comment on the component explaining usage
- Handle empty/null prop states gracefully

Example if it's a data display component — show loading skeleton fallback.
