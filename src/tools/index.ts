import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerSnowflakeQueryExecutorTool } from "./snowflake-query-executor.js";

export async function registerTools(server: McpServer) {
    await registerSnowflakeQueryExecutorTool(server);
}

