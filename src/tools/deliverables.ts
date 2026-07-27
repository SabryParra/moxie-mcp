import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getMoxieClient } from "../client/moxie-client.js";

export function registerDeliverableTools(server: McpServer) {
  server.tool(
    "approve_deliverable",
    "Approve a deliverable/task that is in Client Workflow / Approval status in the Project Kanban",
    {
      clientName: z.string().describe("Exact match of the client name"),
      projectName: z.string().describe("Exact match of the project name"),
      deliverableName: z.string().describe("Exact match of the deliverable/task name"),
    },
    async (params) => {
      try {
        const client = getMoxieClient();

        const result = await client.post<Record<string, unknown>>("/action/deliverable/approve", params);
        return {
          content: [
            {
              type: "text",
              text: `Successfully approved deliverable: ${params.deliverableName}\n\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Failed to approve deliverable: ${message}` }],
          isError: true,
        };
      }
    }
  );
}
