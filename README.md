# HRM

A small HR management system: employee directory with rank/manager hierarchy
(soft delete), attendance, dynamically-configurable form types and multi-step
approval workflows, salary import, and permission-based access control.

- `src/` — React (Vite) frontend
- `server/` — NestJS + Prisma (SQLite) backend API

## Run locally

```bash
# backend
cd server
npm install
npm run prisma:migrate   # creates the SQLite db
npm run seed             # demo employees, form types, workflows, salary history
npm run dev               # http://localhost:4000/api

# frontend (separate terminal, from the repo root)
npm install
npm run dev               # http://localhost:5173
```

## Demo accounts

Every seeded account uses the password `matkhau123`.

| Email | Role |
|---|---|
| giamdoc@nhsv.vn | Super-admin (all permissions) |
| quanly@nhsv.vn | Manager — company-wide request/salary visibility |
| truongnhom@nhsv.vn | Team lead — can correct team attendance |
| tuanln@nhsv.vn | Regular employee, no admin permissions |

Permissions are granted per-employee from **Quản trị → Phân quyền** (requires
the `permissions.manage` permission) and take effect on next login.
