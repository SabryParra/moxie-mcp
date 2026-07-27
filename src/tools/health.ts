import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { getMoxieClient } from "../client/moxie-client.js";

export function registerHealthTool(server: McpServer) {
  server.tool(
    "moxie_health_check",
    "Check if the Moxie MCP server is properly configured and can connect to the Moxie API",
    {},
    async () => {
      try {
        const apiKey = process.env.MOXIE_API_KEY;
        const baseUrl = process.env.MOXIE_BASE_URL;

        const checks: Record<string, string | boolean> = {
          server_status: "running",
          server_version: "2.0.0",
          moxie_api_key_configured: !!apiKey,
          moxie_base_url_configured: !!baseUrl,
        };

        if (apiKey) {
          checks.moxie_api_key_prefix = apiKey.substring(0, 8) + "...";
        }

        if (baseUrl) {
          checks.moxie_base_url = baseUrl;
        }

        if (apiKey && baseUrl) {
          try {
            const client = getMoxieClient();
            await client.get("/action/clients/list");
            checks.api_connection = "connected";
          } catch {
            checks.api_connection = "failed - check your API key and base URL";
          }
        } else {
          checks.api_connection = "skipped - missing configuration";
        }

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(checks, null, 2),
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Health check failed: ${message}` }],
          isError: true,
        };
      }
    }
  );
}
