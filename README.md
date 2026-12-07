# Tenant-aware access control in NestJS

This is a small educational code sample for a LinkedIn Featured item. It was written from scratch and is **not production code** or a copy of employer code. It demonstrates one pattern: the browser selects a tenant, while the API independently verifies membership and limits the data query to that tenant.

**Featured title:** Tenant-aware access control in NestJS  
**Featured description:** An educational example of server-side tenant membership checks and tenant-scoped data access, with a small React client. Not production code.

## Files

- `tenant-projects.guard.ts` — checks authenticated identity and tenant membership/permission.
- `tenant-projects.controller.ts` — protects a tenant-scoped route.
- `tenant-projects.service.ts` — passes the authorized tenant scope to the repository query.
- `TenantProjects.tsx` — small React client that displays projects from the API.

## Security points to explain

1. The tenant ID in the URL is a requested scope, not proof of access.
2. The controller declares `AuthGuard('jwt')` before `TenantProjectsGuard`. NestJS runs guards in declaration order, so authentication must populate `request.user` before membership is checked.
3. The guard asks the membership/permission service about the user and tenant.
4. The controller passes the guard-established tenant context to the service.
5. The database query is filtered by that tenant. Every read and write path needs the same scope check.
6. Production also needs careful decisions about cache keys, background jobs, logs, audit events, and tests for cross-tenant access.

The repository and membership service are abstract contracts; wire them to concrete providers in a NestJS module. The Passport JWT strategy is also supplied by the host application. The React example sends credentials with the request, so configure the strategy for the host app's cookie/session setup, or adapt the request to use the host app's bearer-token flow. The client expects the API to use the `/api` prefix; configure that prefix or adjust the fetch path. Do not claim that this snippet by itself secures a complete application.

To wire the NestJS providers, bind `TenantMembershipService` to a concrete membership adapter and `ProjectRepository` to a database adapter, then register `TenantProjectsGuard` and `TenantProjectsService` in the module. The database adapter must apply `tenantId` in the query predicate.

## Suggested GitHub repository description

`Small NestJS and React example showing server-side tenant membership checks and tenant-scoped data access. Educational sample; not production code.`

Before making a repository public, review every file for secrets, personal data, copied employer code, and accidental production identifiers. Add a license only if you are comfortable granting those reuse terms.

## References

- [NestJS guards](https://docs.nestjs.com/guards)
- [NestJS Passport recipe](https://docs.nestjs.com/recipes/passport)

