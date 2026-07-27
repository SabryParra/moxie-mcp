import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerTools } from "./tools/index.js";

export function createServer() {
  const server = new McpServer({
    name: "moxie-mcp",
    version: "2.0.0",
    description: "Moxie CRM MCP server - manage clients, projects, invoices, time tracking, and more",
  });

  registerTools(server);

  server.resource(
    "workspace-config",
    new ResourceTemplate("moxie://workspace/config", { list: undefined }),
    {
      description: "Moxie workspace configuration details",
    },
    async (_uri) => {
      return {
        contents: [
          {
            uri: "moxie://workspace/config",
            text: JSON.stringify(
              {
                baseUrl: process.env.MOXIE_BASE_URL || "not set",
                apiKeyConfigured: !!process.env.MOXIE_API_KEY,
                serverVersion: "2.0.0",
              },
              null,
              2
            ),
            mimeType: "application/json",
          },
        ],
      };
    }
  );

  server.resource(
    "server-info",
    new ResourceTemplate("moxie://server/info", { list: undefined }),
    {
      description: "Moxie MCP server information and version",
    },
    async (_uri) => {
      return {
        contents: [
          {
            uri: "moxie://server/info",
            text: JSON.stringify(
              {
                name: "moxie-mcp",
                version: "2.0.0",
                description: "Upgraded MCP server for Moxie CRM",
                tools: [
                  "list_clients", "search_clients", "create_client",
                  "search_contacts", "create_contact",
                  "search_projects", "create_project", "update_project", "list_project_task_stages",
                  "search_payable_invoices", "create_invoice", "apply_payment",
                  "create_task",
                  "create_time_entry",
                  "create_expense",
                  "list_pipeline_stages", "create_opportunity",
                  "create_ticket", "create_ticket_comment",
                  "list_form_names", "create_form_submission",
                  "attach_file_from_url",
                  "create_or_update_calendar_event", "delete_calendar_event",
                  "approve_deliverable",
                  "list_email_templates", "list_invoice_templates", "list_vendor_names", "list_workspace_users",
                  "moxie_health_check",
                ],
              },
              null,
              2
            ),
            mimeType: "application/json",
          },
        ],
      };
    }
  );

  return server;
}
