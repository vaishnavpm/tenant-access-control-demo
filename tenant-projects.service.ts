import { Injectable } from '@nestjs/common';

export type ProjectSummary = {
  id: string;
  name: string;
  status: 'active' | 'archived';
};

// Adapter this contract to your ORM/repository. Always include tenantId in
// the database predicate; do not fetch broadly and filter only in the client.
export abstract class ProjectRepository {
  abstract findSummariesByTenant(tenantId: string): Promise<ProjectSummary[]>;
}

@Injectable()
export class TenantProjectsService {
  constructor(private readonly repository: ProjectRepository) {}

  listForTenant(authorizedTenantId: string): Promise<ProjectSummary[]> {
    return this.repository.findSummariesByTenant(authorizedTenantId);
  }
}

