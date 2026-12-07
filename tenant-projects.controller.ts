import {
  Controller,
  Get,
  InternalServerErrorException,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';
import { TenantProjectsGuard } from './tenant-projects.guard';
import { TenantProjectsService } from './tenant-projects.service';

type ScopedRequest = Request & {
  tenantAccess?: { tenantId: string };
};

@Controller('tenants/:tenantId/projects')
// Guards run in declaration order: authenticate first, then authorize tenant access.
@UseGuards(AuthGuard('jwt'), TenantProjectsGuard)
export class TenantProjectsController {
  constructor(private readonly projects: TenantProjectsService) {}

  @Get()
  list(@Req() request: ScopedRequest) {
    const tenantId = request.tenantAccess?.tenantId;
    if (!tenantId) {
      throw new InternalServerErrorException('Tenant access scope was not established');
    }

    return this.projects.listForTenant(tenantId);
  }
}

