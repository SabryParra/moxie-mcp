import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getMoxieClient } from "../client/moxie-client.js";
import type { Invoice, CreateInvoiceInput } from "../types/moxie.js";

export function registerInvoiceTools(server: McpServer) {
  server.tool(
    "search_payable_invoices",
    "Search for payable invoices in your Moxie workspace",
    {
      query: z.string().optional().describe("Search query to filter invoices"),
    },
    async ({ query }) => {
      try {
        const client = getMoxieClient();
        const params = query ? { query } : undefined;
        const invoices = await client.get<Invoice[]>("/action/payableInvoices/search", params);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(invoices, null, 2),
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Failed to search invoices: ${message}` }],
          isError: true,
        };
      }
    }
  );

  server.tool(
    "create_invoice",
    "Create a new invoice in Moxie CRM. If sendTo is not provided, the invoice will be created as a draft.",
    {
      clientName: z.string().describe("Exact name of the client (must match existing client record)"),
      invoiceNumber: z.string().optional().describe("Invoice number/identifier"),
      templateName: z.string().optional().describe("Invoice template name (must match existing template)"),
      dueDate: z.string().optional().describe("Payment due date (YYYY-MM-DD format)"),
      taxRate: z.number().optional().describe("Tax rate as decimal (e.g., 0.08 for 8%)"),
      discountPercent: z.number().optional().describe("Discount percentage as decimal"),
      paymentInstructions: z.string().optional().describe("Payment instructions text"),
      items: z
        .array(
          z.object({
            description: z.string().optional().describe("Line item description"),
            quantity: z.number().optional().describe("Quantity"),
            rate: z.number().optional().describe("Unit rate/price"),
            taxable: z.boolean().optional().describe("Whether this item is taxable"),
            projectName: z.string().optional().describe("Project name to associate this line item with"),
          })
        )
        .describe("Array of invoice line items"),
      sendInvoice: z.boolean().optional().describe("Set to true to send the invoice immediately upon creation"),
      sendToContacts: z.array(z.string()).optional().describe("Email addresses to send the invoice to"),
      emailTemplateName: z.string().optional().describe("Email template name for sending the invoice"),
    },
    async (params) => {
      try {
        const client = getMoxieClient();

        const createInput: CreateInvoiceInput = {
          clientName: params.clientName,
          invoiceNumber: params.invoiceNumber,
          templateName: params.templateName,
          dueDate: params.dueDate,
          taxRate: params.taxRate,
          discountPercent: params.discountPercent,
          paymentInstructions: params.paymentInstructions,
          items: params.items,
        };

        if (params.sendInvoice || params.sendToContacts || params.emailTemplateName) {
          createInput.sendTo = {
            send: params.sendInvoice,
            contacts: params.sendToContacts,
            emailTemplateName: params.emailTemplateName,
          };
        }

        const result = await client.post<Invoice>("/action/invoices/create", createInput);
        const status = params.sendInvoice ? "sent" : "created as draft";
        return {
          content: [
            {
              type: "text",
              text: `Successfully ${status} invoice for ${params.clientName}\n\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Failed to create invoice: ${message}` }],
          isError: true,
        };
      }
    }
  );

  server.tool(
    "apply_payment",
    "Apply a payment to an open invoice. The Moxie public API only exposes STANDARD invoices: only the open invoices returned by search_payable_invoices can be paid here. Deposit invoices (DEPOSIT) are not exposed; record their payment in the Moxie web app.",
    {
      invoiceNumber: z.string().describe("Formatted invoice number, as returned by search_payable_invoices (e.g., E-2023-79)"),
      amount: z.number().describe("Payment amount"),
      date: z.string().describe("Date of payment (YYYY-MM-DD format)"),
      clientName: z.string().optional().describe("Client name (required only if duplicate invoice numbers exist)"),
      paymentType: z.enum(["STRIPE", "CHECK", "BANK_TRANSFER", "CASH", "VENMO", "PAYPAL", "ZELLE", "APP_PAYOUT", "CREDIT_CARD", "OTHER"]).optional().describe("Payment method type"),
      referenceNumber: z.string().optional().describe("Informational reference number for payment history"),
      memo: z.string().optional().describe("Notes about the payment"),
    },
    async (params) => {
      try {
        const client = getMoxieClient();

        const result = await client.post<Record<string, unknown>>("/action/payment/create", params);
        return {
          content: [
            {
              type: "text",
              text: `Successfully applied payment of ${params.amount} to invoice ${params.invoiceNumber}\n\n${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        // Relevé du 2026-09-28 : une facture d'acompte (DEPOSIT) rend ce 404 quel que soit le format du numéro.
        const hint = message.includes("Cannot locate invoice")
          ? `\n${params.invoiceNumber} is not an open STANDARD invoice (see search_payable_invoices). Deposit invoices (DEPOSIT) are not exposed by the Moxie public API: record this payment in the Moxie web app instead of retrying other number formats.`
          : "";
        return {
          content: [{ type: "text", text: `Failed to apply payment: ${message}${hint}` }],
          isError: true,
        };
      }
    }
  );
}
