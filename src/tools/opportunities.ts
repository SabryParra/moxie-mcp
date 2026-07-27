import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getMoxieClient } from "../client/moxie-client.js";
import type { PipelineStage } from "../types/moxie.js";

export function registerOpportunityTools(server: McpServer) {
  server.tool(
    "list_pipeline_stages",
    "List all pipeline stages for opportunities in your workspace",
    {},
    async () => {
      try {
        const client = getMoxieClient();
        const stages = await client.get<PipelineStage[]>("/action/pipelineStages/list");
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(stages, null, 2),
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Failed to list pipeline stages: ${message}` }],
          isError: true,
        };
      }
    }
  );

  server.tool(
    "create_opportunity",
    "Create a new sales opportunity in the pipeline",
    {
      name: z.string().describe("Name/title of the opportunity"),
      clientName: z.string().optional().describe("Exact match of a client name in the CRM"),
      stageName: z.string().optional().describe("Pipeline stage name (use list_pipeline_stages to see available stages)"),
      value: z.number().optional().describe("Estimated value of the opportunity"),
      estCloseDate: z.string().optional().describe("Expected close date (YYYY-MM-DD format)"),
      description: z.string().optional().describe("Description of the opportunity"),
      leadInfo: z.object({
        firstName: z.string().optional().describe("Lead's first name"),
        lastName: z.string().optional().describe("Lead's last name"),
        email: z.string().optional().describe("Lead's email address"),
        phone: z.string().optional().describe("Lead's phone number"),
        role: z.string().optional().describe("Lead's role/title"),
        businessName: z.string().optional().describe("Lead's business/company name"),
        website: z.string().optional().describe("Lead's website URL"),
        address1: z.string().optional().describe("Street address line 1"),
        address2: z.string().optional().describe("Street address line 2"),
        city: z.string().optional().describe("City"),
        locality: z.string().optional().describe("State/Province/Region"),
        postal: z.string().optional().describe("Postal/ZIP code"),
        country: z.string().optional().describe("Country"),
        sourceUrl: z.string().optional().describe("Source URL"),
        leadSource: z.string().optional().describe("Lead source tracking"),
        answers: z.array(z.object({
          fieldKey: z.string().describe("Property key for reporting"),
          question: z.string().describe("Question text"),
          answer: z.string().describe("Answer provided"),
        })).optional().describe("Custom question/answer pairs"),
      }).optional().describe("Lead contact information and custom answers"),
      toDos: z.array(z.object({
        item: z.string().describe("Action item description"),
        complete: z.boolean().optional().describe("Whether the item is complete"),
        dueDate: z.string().optional().describe("Due date (YYYY-MM-DD format)"),
      })).optional().describe("To-do items for this opportunity"),
      customValues: z.record(z.string(), z.string()).optional().describe("Map of custom field values. Keys must match pipeline custom fields exactly"),
    },
    async (params) => {
      try {
        const client = getMoxieClient();

        const result = await client.post<Record<string, unknown>>("/action/opportunities/create", params);
        return {
          content: [
            {
              type: "text",
              text: `Successfully created opportunity: ${params.name}\n\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Failed to create opportunity: ${message}` }],
          isError: true,
        };
      }
    }
  );
}
