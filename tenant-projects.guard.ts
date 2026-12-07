import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

type AuthenticatedUser = { sub: string };

type TenantAccessRequest = Request & {
  user?: AuthenticatedUser;
  tenantAccess?: { tenantId: string };
};

// Implement this contract with the application's membership/permission store.
export abstract class TenantMembershipService {
  abstract canReadProjects(userId: string, tenantId: string): Promise<boolean>;
}

@Injectable()
export class TenantProjectsGuard implements CanActivate {
  constructor(private readonly memberships: TenantMembershipService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<TenantAccessRequest>();
    const userId = request.user?.sub;
    const tenantId = request.params.tenantId;

    // Authentication middleware should run first and populate request.user.
    if (!userId) throw new UnauthorizedException();
    if (!tenantId) throw new ForbiddenException();

    const allowed = await this.memberships.canReadProjects(userId, tenantId);
    if (!allowed) throw new ForbiddenException();

    // Downstream handlers use the scope established after server-side checking.
    request.tenantAccess = { tenantId };
    return true;
  }
}

