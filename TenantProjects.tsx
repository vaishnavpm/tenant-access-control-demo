'use client';

import { useEffect, useState } from 'react';

type Project = { id: string; name: string; status: 'active' | 'archived' };

type Props = {
  // Selected from the user's available workspaces. The API still checks it.
  selectedTenantId: string;
};

export function TenantProjects({ selectedTenantId }: Props) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [message, setMessage] = useState('Loading projects…');

  useEffect(() => {
    const controller = new AbortController();
    setProjects([]);

    async function load() {
      setMessage('Loading projects…');
      try {
        const response = await fetch(
          `/api/tenants/${encodeURIComponent(selectedTenantId)}/projects`,
          { credentials: 'include', signal: controller.signal },
        );

        if (!response.ok) throw new Error('Could not load this workspace.');
        const data = (await response.json()) as Project[];
        setProjects(data);
        setMessage(data.length ? '' : 'No projects are available here yet.');
      } catch (error) {
        if (controller.signal.aborted) return;
        setProjects([]);
        setMessage(
          error instanceof Error ? error.message : 'Could not load projects.',
        );
      }
    }

    if (selectedTenantId) void load();
    else setMessage('Choose a workspace to view projects.');

    return () => controller.abort();
  }, [selectedTenantId]);

  return (
    <section aria-labelledby="projects-heading">
      <h2 id="projects-heading">Workspace projects</h2>
      {message && <p role="status">{message}</p>}
      <ul>
        {projects.map((project) => (
          <li key={project.id}>
            {project.name} <span>({project.status})</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

