import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getMoxieClient } from "../client/moxie-client.js";
import type { Contact } from "../types/moxie.js";

export function registerContactTools(server: McpServer) {
  server.tool(
    "search_contacts",
    "Search for contacts in your Moxie workspace",
    {
      query: z.string().optional().describe("Search query to find contacts by first, last, or email"),
    },
    async ({ query }) => {
      try {
        const client = getMoxieClient();
        const params = query ? { query } : undefined;
        const contacts = await client.get<Contact[]>("/action/contacts/search", params);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(contacts, null, 2),
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Failed to search contacts: ${message}` }],
          isError: true,
        };
      }
    }
  );

  server.tool(
    "create_contact",
    "Create a new contact record and optionally associate with a client",
    {
      clientName: z.string().optional().describe("Exact name of an existing client to associate this contact with"),
      first: z.string().optional().describe("Contact's first name"),
      last: z.string().optional().describe("Contact's last name"),
      role: z.string().optional().describe("Contact's role/title"),
      phone: z.string().optional().describe("Phone number"),
      email: z.string().optional().describe("Email address"),
      notes: z.string().optional().describe("Notes about the contact"),
      defaultContact: z.boolean().optional().describe("Set as default contact (receives all notifications)"),
      invoiceContact: z.boolean().optional().describe("Set as invoice contact (receives invoice notifications)"),
      portalAccess: z.boolean().optional().describe("Grant client portal access"),
    },
    async (params) => {
      try {
        const client = getMoxieClient();

        const result = await client.post<Contact>("/action/contacts/create", params);
        return {
          content: [
            {
              type: "text",
              text: `Successfully created contact: ${params.first || ""} ${params.last || ""}\n\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Failed to create contact: ${message}` }],
          isError: true,
        };
      }
    }
  );
}
