# Architecture Rules

- Feature-based NestJS structure only
- No layered architecture
- All workspace data must include workspace_id
- JWT + httpOnly cookies
- RBAC with Roles + Permissions
- Multi-tenant isolation required
- No cross-workspace queries
- Swagger required
- SWR used in frontend
- DTO validation mandatory