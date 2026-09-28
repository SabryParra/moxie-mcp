import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getMoxieClient } from '../client/moxie-client.js';
import type {
  Client,
  Project,
  CreateProjectInput,
  UpdateProjectInput,
  ProjectTaskStage,
} from '../types/moxie.js';

export function registerProjectTools(server: McpServer) {
  server.tool(
    'search_projects',
    'List the active projects of one client (the Moxie API does not expose inactive projects). clientName (full name, case-insensitive) or clientId is required.',
    {
      clientName: z
        .string()
        .optional()
        .describe('Exact client name, resolved against the Moxie client list'),
      clientId: z
        .string()
        .optional()
        .describe('Moxie client id, when already known from search_clients'),
    },
    async ({ clientName, clientId }) => {
      try {
        if (!clientId && !clientName) {
          throw new Error('One of clientId or clientName is required');
        }
        const client = getMoxieClient();

        let resolvedId = clientId;
        if (!resolvedId) {
          const clients = await client.get<Client[]>('/action/clients/list');
          const wanted = clientName!.trim().toLowerCase();
          const matches = clients.filter(
            (c) => c.name.trim().toLowerCase() === wanted
          );
          if (matches.length === 0) {
            return {
              content: [
                {
                  type: 'text',
                  text: `No Moxie client named "${clientName}". Use search_clients to find the exact name.`,
                },
              ],
            };
          }
          if (matches.length > 1 || !matches[0].id) {
            return {
              content: [
                {
                  type: 'text',
                  text: `Client name "${clientName}" is ambiguous (${matches.length} matches). Use clientId instead:\n${JSON.stringify(
                    matches.map(({ id, name }) => ({ id, name })),
                    null,
                    2
                  )}`,
                },
              ],
            };
          }
          resolvedId = matches[0].id;
        }

        // pod01 ignore clientId et rend les projets actifs de tous les clients (relevé le 2026-09-28) : on refiltre.
        // ponytail: une recherche sans filtre effectif rend tout le compte ; si pod01 se met à paginer,
        // filtrer par query=<nom exact du client>, qu'il honore.
        const projects = (
          await client.get<Project[]>('/action/projects/search', { clientId: resolvedId })
        ).filter((p) => p.clientId === resolvedId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(projects, null, 2),
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: 'text', text: `Failed to search projects: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  server.tool(
    'create_project',
    'Create a new project in Moxie CRM',
    {
      clientName: z
        .string()
        .describe('Exact name of the client to associate this project with'),
      name: z.string().describe('Name of the project'),
      templateName: z.string().optional().describe('Project template name to use (creates settings + tasks from template)'),
      description: z.string().optional().describe('Project description'),
      startDate: z
        .string()
        .optional()
        .describe('Project start date (YYYY-MM-DD format)'),
      dueDate: z
        .string()
        .optional()
        .describe('Project due date (YYYY-MM-DD format)'),
      feeType: z
        .enum(['Hourly', 'Fixed Price', 'Retainer', 'Per Item'])
        .optional()
        .describe('Fee schedule type'),
      amount: z.number().optional().describe('Fee amount'),
      hexColor: z.string().optional().describe('Project display color'),
      portalAccess: z
        .string()
        .optional()
        .describe('Client portal access level (None, Overview, Full access, Read only)'),
      showTimeWorkedInPortal: z.boolean().optional().describe('Whether time worked is visible in client portal'),
    },
    async (params) => {
      try {
        const client = getMoxieClient();

        const createInput: CreateProjectInput = {
          clientName: params.clientName,
          name: params.name,
          templateName: params.templateName,
          description: params.description,
          startDate: params.startDate,
          dueDate: params.dueDate,
          hexColor: params.hexColor,
          portalAccess: params.portalAccess,
          showTimeWorkedInPortal: params.showTimeWorkedInPortal,
        };

        if (params.feeType !== undefined || params.amount !== undefined) {
          createInput.feeSchedule = {
            feeType: params.feeType,
            amount: params.amount,
          };
        }

        const result = await client.post<Project>(
          '/action/projects/create',
          createInput
        );
        return {
          content: [
            {
              type: 'text',
              text: `Successfully created project: ${result.name}\n\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: 'text', text: `Failed to create project: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  server.tool(
    'update_project',
    'Update an existing project in Moxie CRM. A fee change (feeType, amount) is merged into the project\'s current fee schedule, read first; Moxie only exposes active projects, so a fee change on an inactive project is refused.',
    {
      projectId: z.string().optional().describe('ID of the project to update'),
      projectName: z
        .string()
        .optional()
        .describe('Name of the project to update (alternative to projectId)'),
      clientName: z
        .string()
        .optional()
        .describe('Client name (required if using projectName)'),
      name: z.string().optional().describe('New project name'),
      description: z.string().optional().describe('New project description'),
      startDate: z
        .string()
        .optional()
        .describe('New start date (YYYY-MM-DD format)'),
      dueDate: z
        .string()
        .optional()
        .describe('New due date (YYYY-MM-DD format)'),
      feeType: z
        .enum(['Hourly', 'Fixed Price', 'Retainer', 'Per Item'])
        .optional()
        .describe('Fee schedule type'),
      amount: z.number().optional().describe('Fee amount'),
      hexColor: z.string().optional().describe('New project display color'),
      portalAccess: z
        .string()
        .optional()
        .describe('New client portal access level'),
      active: z.boolean().optional().describe('Whether the project is active'),
    },
    async (params) => {
      try {
        const client = getMoxieClient();

        let id = params.projectId;
        if (!id) {
          if (!params.projectName || !params.clientName) {
            throw new Error('projectId, or projectName with clientName, is required');
          }
          const wanted = params.clientName.trim().toLowerCase();
          const owner = (await client.get<Client[]>('/action/clients/list')).find(
            (c) => c.name.trim().toLowerCase() === wanted
          );
          if (!owner?.id) {
            throw new Error(`No Moxie client named "${params.clientName}"`);
          }
          // La recherche Moxie peut rendre les projets d'autres clients : on refiltre.
          const matches = (
            await client.get<Project[]>('/action/projects/search', { clientId: owner.id })
          ).filter((p) => p.clientId === owner.id && p.name === params.projectName);
          if (matches.length !== 1 || !matches[0].id) {
            throw new Error(
              `Project "${params.projectName}" not found or ambiguous (${matches.length} matches); pass projectId`
            );
          }
          id = matches[0].id;
        }

        // Moxie attend PATCH avec `id` : POST rend 500 « Request method 'POST' is not supported »,
        // et `projectId` rend 412 (relevé le 2026-09-28).
        const updateInput: UpdateProjectInput = {
          id,
          name: params.name,
          description: params.description,
          startDate: params.startDate,
          dueDate: params.dueDate,
          hexColor: params.hexColor,
          portalAccess: params.portalAccess,
          active: params.active,
        };

        if (params.feeType !== undefined || params.amount !== undefined) {
          // Un PATCH sur feeSchedule peut remplacer tout le barème (sémantique non prouvée) : on renvoie
          // le barème lu, complet. La recherche ne rend que les projets actifs : sans lecture, on refuse.
          const current = (
            await client.get<Project[]>('/action/projects/search', { id })
          ).find((p) => p.id === id);
          if (!current) {
            throw new Error(
              `Project ${id} not updated: the Moxie API returns only active projects and this one was not found, so its fee schedule cannot be read and a fee change could erase it. Change an inactive project's fee in the Moxie interface; do not reactivate the project for this without the user's say-so.`
            );
          }
          updateInput.feeSchedule = { ...current.feeSchedule };
          if (params.feeType !== undefined) updateInput.feeSchedule.feeType = params.feeType;
          if (params.amount !== undefined) updateInput.feeSchedule.amount = params.amount;
        }

        const result = await client.patch<Project>(
          '/action/projects/update',
          updateInput
        );
        return {
          content: [
            {
              type: 'text',
              text: `Successfully updated project: ${result.name}\n\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            { type: 'text', text: `Failed to update project: ${message}` },
          ],
          isError: true,
        };
      }
    }
  );

  server.tool(
    'list_project_task_stages',
    'List all available project task stages in your workspace',
    {},
    async () => {
      try {
        const client = getMoxieClient();
        const stages = await client.get<ProjectTaskStage[]>(
          '/action/taskStages/list'
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(stages, null, 2),
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list project task stages: ${message}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
