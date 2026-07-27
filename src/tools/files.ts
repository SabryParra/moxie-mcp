import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getMoxieClient } from "../client/moxie-client.js";

export function registerFileTools(server: McpServer) {
  server.tool(
    "attach_file_from_url",
    "Attach a file to a Moxie record by providing a URL. The file will be downloaded and attached.",
    {
      type: z.enum(["CLIENT", "PROJECT", "DELIVERABLE", "OPPORTUNITY", "EXPENSE", "TICKET"]).describe("Type of object to attach the file to"),
      id: z.string().describe("The unique identifier of the object"),
      fileName: z.string().optional().describe("Name to give the attached file"),
      fileUrl: z.string().describe("Valid HTTPS URL that Moxie will fetch the file from"),
    },
    async (params) => {
      try {
        const client = getMoxieClient();

        const result = await client.post<Record<string, unknown>>("/action/attachments/createFromUrl", params);
        return {
          content: [
            {
              type: "text",
              text: `Successfully attached file from URL\n\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Failed to attach file: ${message}` }],
          isError: true,
        };
      }
    }
  );
}
