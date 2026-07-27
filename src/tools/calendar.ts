import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getMoxieClient } from "../client/moxie-client.js";

export function registerCalendarTools(server: McpServer) {
  server.tool(
    "create_or_update_calendar_event",
    "Create or update a calendar event in the Moxie Homebase calendar. Use eventId to update an existing event.",
    {
      eventId: z.string().optional().describe("ICS Calendar Event ID for updating existing events"),
      summary: z.string().describe("Title/summary of the event"),
      startTime: z.string().describe("Start time in ISO format without timezone (e.g., 2024-07-06T08:00:00)"),
      endTime: z.string().describe("End time in ISO format without timezone (e.g., 2024-07-06T08:30:00)"),
      timezone: z.string().describe("ISO timezone value (e.g., America/New_York, Europe/London)"),
      description: z.string().optional().describe("Long description of the event"),
      location: z.string().optional().describe("Physical or online location"),
      busy: z.boolean().optional().describe("Whether the event blocks scheduling (default true)"),
      userEmail: z.string().optional().describe("Email of the event owner. Defaults to workspace owner if not provided"),
    },
    async (params) => {
      try {
        const client = getMoxieClient();

        const result = await client.post<Record<string, unknown>>("/action/calendar/createOrUpdate", params);
        return {
          content: [
            {
              type: "text",
              text: `Successfully ${params.eventId ? "updated" : "created"} calendar event: ${params.summary}\n\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Failed to create/update calendar event: ${message}` }],
          isError: true,
        };
      }
    }
  );

  server.tool(
    "delete_calendar_event",
    "Delete a calendar event by its event ID",
    {
      eventId: z.string().describe("ID of the event to delete (the eventId used in createOrUpdate)"),
    },
    async (params) => {
      try {
        const client = getMoxieClient();

        await client.delete<void>(`/action/calendar/${params.eventId}`);
        return {
          content: [
            {
              type: "text",
              text: `Successfully deleted calendar event ${params.eventId}`,
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Failed to delete calendar event: ${message}` }],
          isError: true,
        };
      }
    }
  );
}
