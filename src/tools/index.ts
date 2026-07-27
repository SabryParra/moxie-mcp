import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { registerClientTools } from "./clients.js";
import { registerContactTools } from "./contacts.js";
import { registerProjectTools } from "./projects.js";
import { registerInvoiceTools } from "./invoices.js";
import { registerTaskTools } from "./tasks.js";
import { registerTimeEntryTools } from "./time-entries.js";
import { registerExpenseTools } from "./expenses.js";
import { registerOpportunityTools } from "./opportunities.js";
import { registerTicketTools } from "./tickets.js";
import { registerFormTools } from "./forms.js";
import { registerFileTools } from "./files.js";
import { registerCalendarTools } from "./calendar.js";
import { registerDeliverableTools } from "./deliverables.js";
import { registerTemplateTools } from "./templates.js";
import { registerHealthTool } from "./health.js";

export function registerTools(server: McpServer) {
  registerClientTools(server);
  registerContactTools(server);
  registerProjectTools(server);
  registerTaskTools(server);
  registerDeliverableTools(server);
  registerInvoiceTools(server);
  registerExpenseTools(server);
  registerTimeEntryTools(server);
  registerOpportunityTools(server);
  registerTicketTools(server);
  registerFormTools(server);
  registerFileTools(server);
  registerCalendarTools(server);
  registerTemplateTools(server);
  registerHealthTool(server);
}
