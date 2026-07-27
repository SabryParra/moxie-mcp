#!/usr/bin/env node

import dotenv from "dotenv";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./server.js";

dotenv.config();

async function main() {
  const missing: string[] = [];
  if (!process.env.MOXIE_API_KEY) missing.push("MOXIE_API_KEY");
  if (!process.env.MOXIE_BASE_URL) missing.push("MOXIE_BASE_URL");

  if (missing.length > 0) {
    console.error(
      `[moxie-mcp] FATAL: Missing required environment variables: ${missing.join(", ")}`
    );
    console.error(
      "[moxie-mcp] Create a .env file or set them in your Claude JSON config."
    );
    console.error(
      "[moxie-mcp] See .env.example for reference."
    );
    process.exit(1);
  }

  const server = createServer();
  const transport = new StdioServerTransport();

  await server.connect(transport);
}

main().catch((error) => {
  console.error("[moxie-mcp] Fatal error:", error);
  process.exit(1);
});
