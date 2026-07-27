import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getMoxieClient } from "../client/moxie-client.js";

export function registerExpenseTools(server: McpServer) {
  server.tool(
    "create_expense",
    "Create a new expense record in Moxie",
    {
      description: z.string().describe("Description of the expense"),
      amount: z.number().describe("Expense amount"),
      date: z.string().describe("Expense date in ISO-8601 format (e.g., 2023-07-20T00:00:00.000+00:00)"),
      currency: z.string().optional().describe("ISO 4217 currency code (e.g., USD, EUR). Defaults to workspace currency"),
      paid: z.boolean().optional().describe("Whether the expense has been paid or is due in the future"),
      reimbursable: z.boolean().optional().describe("Whether the expense is eligible for reimbursement through invoicing"),
      markupPercentage: z.number().optional().describe("Markup percentage for reimbursable expenses when applied to invoice"),
      vendor: z.string().optional().describe("Exact match of a Vendor record name in Moxie"),
      clientName: z.string().optional().describe("Exact match of a client record name to allocate this expense to"),
      category: z.string().optional().describe("Expense category"),
      billNo: z.string().optional().describe("Bill/reference number"),
      notes: z.string().optional().describe("Additional notes about the expense"),
    },
    async (params) => {
      try {
        const client = getMoxieClient();

        const result = await client.post<Record<string, unknown>>("/action/expenses/create", params);
        return {
          content: [
            {
              type: "text",
              text: `Successfully created expense: ${params.description}\n\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Failed to create expense: ${message}` }],
          isError: true,
        };
      }
    }
  );
}
